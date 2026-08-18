"use client";

import katex from "katex";
import { useMemo } from "react";

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function Latex({
  children,
  display = false,
  className,
}: {
  children: string;
  display?: boolean;
  className?: string;
}) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(children, {
        throwOnError: false,
        strict: false,
        displayMode: display,
        output: "html",
      });
    } catch {
      // Malformed user-authored LaTeX degrades to raw text instead of crashing the page.
      return `<span class="text-red-500">${escapeHtml(children)}</span>`;
    }
  }, [children, display]);

  // eslint-disable-next-line react/no-danger
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
