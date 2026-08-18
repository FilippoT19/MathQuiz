# MathQuiz

Web app (PWA) per memorizzare formule, teoremi e costanti di matematica e fisica
tramite quiz personalizzabili — pensata per l'uso quotidiano da smartphone
("Aggiungi a Home" su iOS), non tramite App Store.

- **Catalogo**: formule/teoremi/costanti renderizzati in LaTeX (KaTeX), sfogliabili per categoria e tipo di risposta.
- **Liste**: raccolte personali di elementi del catalogo (o creati da te) su cui costruire quiz.
- **Quiz**: a tempo o senza limiti, punteggio corretto/errato o a precisione, ordine sequenziale o casuale.
- **Tastierini di risposta pluggable**: numerico, sequenza di cifre a lunghezza variabile (es. cifre di π), composizione di unità SI (es. scomporre il Newton in kg·m·s⁻²) — architettura estensibile per aggiungerne altri.
- **Statistiche**: precisione, punteggio e tempo per formula/lista, con grafici (Recharts).

## Stack

Next.js (App Router) + TypeScript + Tailwind · Supabase (Postgres + Auth magic-link + RLS) · KaTeX · Recharts · Zod · PWA (manifest + service worker minimale) · Vercel.

## Sviluppo locale

```bash
npm install
cp .env.example .env.local   # compila con le chiavi del tuo progetto Supabase
npm run dev
```

## Database

Schema e RLS in `supabase/migrations/`, dati di partenza (categorie, tipi di risposta, catalogo iniziale) in `supabase/seed.sql`. Con la Supabase CLI collegata al progetto:

```bash
supabase db push
```

## Architettura dei tipi di risposta

Ogni tipo di risposta (`numeric`, `numeric_digits`, `unit_composition`, …) è definito in
`src/lib/answer-types/` (schema di validazione, generazione parametri, grading — lato server)
e ha un tastierino corrispondente in `src/components/answer-types/` (lato client). Aggiungerne
uno nuovo significa scrivere questi due file e registrarli nei rispettivi `index.ts`/`registry.tsx`,
senza toccare il motore del quiz.
