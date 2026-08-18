// One-off PNG icon generator — no image-library dependency, just a minimal
// hand-rolled PNG encoder (zlib is Node built-in) drawing a flat pi-symbol
// mark. Re-run with `node scripts/generate-icons.mjs` if the mark changes.
import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, pixels /* RGBA Uint8Array */) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }
  const idat = deflateSync(raw);

  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function drawIcon(size, { padding = 0.18 } = {}) {
  const pixels = Buffer.alloc(size * size * 4);
  const bg = [15, 23, 42]; // #0f172a
  const fg = [226, 232, 240]; // #e2e8f0
  const radius = size * 0.22;

  function setPixel(x, y, [r, g, b], a = 255) {
    const i = (y * size + x) * 4;
    pixels[i] = r;
    pixels[i + 1] = g;
    pixels[i + 2] = b;
    pixels[i + 3] = a;
  }

  function insideRoundedSquare(x, y) {
    const cx = Math.min(Math.max(x, radius), size - radius);
    const cy = Math.min(Math.max(y, radius), size - radius);
    const dx = x - cx;
    const dy = y - cy;
    return dx * dx + dy * dy <= radius * radius || (x >= radius && x <= size - radius) || (y >= radius && y <= size - radius);
  }

  // pi glyph geometry, in unit square [0,1] relative to the padded content box
  const pad = size * padding;
  const contentSize = size - pad * 2;
  const barTop = pad + contentSize * 0.18;
  const barHeight = contentSize * 0.14;
  const legWidth = contentSize * 0.16;
  const legTop = barTop;
  const legBottom = pad + contentSize * 0.88;
  const leftLegX = pad + contentSize * 0.22;
  const rightLegX = pad + contentSize * 0.62;
  const barLeft = pad + contentSize * 0.12;
  const barRight = pad + contentSize * 0.88;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!insideRoundedSquare(x, y)) continue;
      setPixel(x, y, bg);

      const inBar = x >= barLeft && x <= barRight && y >= barTop && y <= barTop + barHeight;
      const inLeftLeg =
        x >= leftLegX && x <= leftLegX + legWidth && y >= legTop && y <= legBottom;
      const inRightLeg =
        x >= rightLegX && x <= rightLegX + legWidth && y >= legTop && y <= legBottom;

      if (inBar || inLeftLeg || inRightLeg) {
        setPixel(x, y, fg);
      }
    }
  }

  return pixels;
}

const sizes = [
  { name: "icon-192.png", size: 192 },
  { name: "icon-512.png", size: 512 },
  { name: "icon-maskable-512.png", size: 512, padding: 0.3 },
  { name: "apple-touch-icon.png", size: 180 },
];

for (const { name, size, padding } of sizes) {
  const pixels = drawIcon(size, { padding });
  const png = encodePng(size, size, pixels);
  writeFileSync(new URL(`../public/icons/${name}`, import.meta.url), png);
  console.log(`wrote public/icons/${name} (${size}x${size})`);
}
