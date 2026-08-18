"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Latex } from "@/components/Latex";
import { UnitCompositionKeypad } from "@/components/answer-types/UnitCompositionKeypad";
import { BASE_UNITS, type BaseUnit } from "@/lib/answer-types/unitComposition";
import type { ItemInput } from "@/lib/items/actions";

export interface ItemEditorCategory {
  id: string;
  name: string;
  parent_id: string | null;
}

export interface ItemEditorInitial {
  title: string;
  description: string;
  categoryId: string;
  latexBody: string;
  answerType: "numeric" | "numeric_digits" | "unit_composition" | "reference";
  answerConfig: Record<string, unknown>;
}

export function ItemEditor({
  categories,
  initial,
  onSubmit,
}: {
  categories: ItemEditorCategory[];
  initial?: ItemEditorInitial;
  onSubmit: (input: ItemInput) => Promise<void>;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [latexBody, setLatexBody] = useState(initial?.latexBody ?? "");
  const [answerType, setAnswerType] = useState(initial?.answerType ?? "numeric");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const initialConfig = initial?.answerConfig ?? {};
  const [correctValue, setCorrectValue] = useState(String(initialConfig.correct_value ?? ""));
  const [tolerance, setTolerance] = useState(String(initialConfig.tolerance ?? "0.01"));
  const [precisionFull, setPrecisionFull] = useState(
    String(initialConfig.precision_full_credit_tolerance ?? "0.01")
  );
  const [precisionZero, setPrecisionZero] = useState(
    String(initialConfig.precision_zero_credit_tolerance ?? "0.5")
  );

  const [referenceValue, setReferenceValue] = useState(String(initialConfig.reference_value ?? ""));
  const [digitLengthMin, setDigitLengthMin] = useState(String(initialConfig.digit_length_min ?? "3"));
  const [digitLengthMax, setDigitLengthMax] = useState(String(initialConfig.digit_length_max ?? "8"));
  const [promptTemplate, setPromptTemplate] = useState(String(initialConfig.prompt_template ?? ""));

  const [allowedUnits, setAllowedUnits] = useState<BaseUnit[]>(
    (initialConfig.allowed_units as BaseUnit[] | undefined) ?? [...BASE_UNITS]
  );
  const [targetExponents, setTargetExponents] = useState<Partial<Record<BaseUnit, number>>>(
    (initialConfig.target_exponents as Partial<Record<BaseUnit, number>> | undefined) ?? {}
  );

  const [referenceLatex, setReferenceLatex] = useState(String(initialConfig.reference_latex ?? ""));

  function toggleUnit(unit: BaseUnit) {
    setAllowedUnits((prev) =>
      prev.includes(unit) ? prev.filter((u) => u !== unit) : [...prev, unit]
    );
  }

  function buildAnswerConfig(): Record<string, unknown> {
    if (answerType === "numeric") {
      return {
        correct_value: Number(correctValue),
        tolerance: Number(tolerance),
        precision_full_credit_tolerance: Number(precisionFull),
        precision_zero_credit_tolerance: Number(precisionZero),
      };
    }
    if (answerType === "numeric_digits") {
      return {
        reference_value: referenceValue.replace(/[^0-9]/g, ""),
        digit_length_min: Number(digitLengthMin),
        digit_length_max: Number(digitLengthMax),
        prompt_template: promptTemplate || undefined,
      };
    }
    if (answerType === "unit_composition") {
      return {
        target_exponents: targetExponents,
        allowed_units: allowedUnits,
      };
    }
    return {
      reference_latex: referenceLatex,
    };
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    try {
      await onSubmit({
        title,
        description,
        categoryId: categoryId || null,
        latexBody,
        answerType,
        answerConfig: buildAnswerConfig(),
      });
    } catch (err) {
      // Next.js redirect() throws internally on success — only real errors land here.
      if (err instanceof Error && !err.message.includes("NEXT_REDIRECT")) {
        setErrorMessage(err.message);
        setSubmitting(false);
      } else {
        throw err;
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 px-4 py-4">
      <div>
        <label className="block text-sm font-medium">Titolo</label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-base outline-none focus:border-neutral-500 dark:border-neutral-700"
          placeholder="Es. Teorema di Pitagora"
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Descrizione (opzionale)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-base outline-none focus:border-neutral-500 dark:border-neutral-700"
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Categoria</label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-base dark:border-neutral-700"
        >
          <option value="">Nessuna categoria</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.parent_id ? "— " : ""}
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium">Formula (LaTeX)</label>
        <input
          required
          value={latexBody}
          onChange={(e) => setLatexBody(e.target.value)}
          className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 font-mono text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
          placeholder="a^2 + b^2 = c^2"
        />
        {latexBody && (
          <div className="mt-2 rounded-lg border border-neutral-200 px-4 py-4 text-center text-xl dark:border-neutral-800">
            <Latex display>{latexBody}</Latex>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium">Tipo di risposta</label>
        <select
          value={answerType}
          onChange={(e) => setAnswerType(e.target.value as typeof answerType)}
          className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-base dark:border-neutral-700"
        >
          <option value="numeric">Numerico</option>
          <option value="numeric_digits">Sequenza di cifre</option>
          <option value="unit_composition">Composizione unità SI</option>
          <option value="reference">Riferimento simbolico</option>
        </select>
      </div>

      {answerType === "numeric" && (
        <div className="space-y-3 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
          <Field label="Valore corretto" value={correctValue} onChange={setCorrectValue} />
          <Field label="Tolleranza (risposta esatta)" value={tolerance} onChange={setTolerance} />
          <Field
            label="Tolleranza per punteggio pieno (modalità precisione)"
            value={precisionFull}
            onChange={setPrecisionFull}
          />
          <Field
            label="Tolleranza oltre la quale il punteggio è 0"
            value={precisionZero}
            onChange={setPrecisionZero}
          />
        </div>
      )}

      {answerType === "numeric_digits" && (
        <div className="space-y-3 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
          <div>
            <label className="block text-xs font-medium text-neutral-500">
              Valore di riferimento (solo cifre, senza punto decimale)
            </label>
            <input
              value={referenceValue}
              onChange={(e) => setReferenceValue(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 font-mono text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
              placeholder="3141592653589793"
            />
          </div>
          <div className="flex gap-3">
            <Field label="Cifre minime" value={digitLengthMin} onChange={setDigitLengthMin} />
            <Field label="Cifre massime" value={digitLengthMax} onChange={setDigitLengthMax} />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500">
              Testo della domanda (usa {"{{digit_length}}"})
            </label>
            <input
              value={promptTemplate}
              onChange={(e) => setPromptTemplate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
              placeholder="Scrivi le prime {{digit_length}} cifre."
            />
          </div>
        </div>
      )}

      {answerType === "unit_composition" && (
        <div className="space-y-4 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
          <div>
            <label className="mb-2 block text-xs font-medium text-neutral-500">
              Unità disponibili nel tastierino
            </label>
            <div className="flex flex-wrap gap-2">
              {BASE_UNITS.map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => toggleUnit(unit)}
                  className={`rounded-full px-3 py-1 font-mono text-sm ${
                    allowedUnits.includes(unit)
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                      : "border border-neutral-300 dark:border-neutral-700"
                  }`}
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-2 block text-xs font-medium text-neutral-500">
              Risposta corretta (usa il tastierino)
            </label>
            <UnitCompositionKeypad
              publicConfig={{ allowed_units: allowedUnits }}
              params={{}}
              value={{ exponents: targetExponents }}
              onChange={(a) => setTargetExponents(a.exponents)}
            />
          </div>
        </div>
      )}

      {answerType === "reference" && (
        <div className="space-y-3 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
          <p className="text-xs text-neutral-500">
            Usa la &quot;Formula (LaTeX)&quot; qui sopra per il solo lato sinistro/prompt (es.{" "}
            <span className="font-mono">\sin(a+b) = \,?</span>), e la risposta qui sotto per il
            lato destro che verrà rivelato.
          </p>
          <div>
            <label className="block text-xs font-medium text-neutral-500">
              Risposta da rivelare (LaTeX)
            </label>
            <input
              value={referenceLatex}
              onChange={(e) => setReferenceLatex(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 font-mono text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
              placeholder="\sin a \cos b + \cos a \sin b"
            />
            {referenceLatex && (
              <div className="mt-2 rounded-lg border border-neutral-200 px-4 py-4 text-center text-xl dark:border-neutral-800">
                <Latex display>{referenceLatex}</Latex>
              </div>
            )}
          </div>
        </div>
      )}

      {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 rounded-lg border border-neutral-300 py-2.5 text-sm dark:border-neutral-700"
        >
          Annulla
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 rounded-lg bg-neutral-900 py-2.5 text-sm font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
        >
          {submitting ? "Salvataggio…" : "Salva"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-neutral-500">{label}</label>
      <input
        type="number"
        step="any"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-base outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
    </div>
  );
}
