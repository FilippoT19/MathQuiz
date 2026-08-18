// Shared prop shape for every keypad component, registered in registry.tsx.
// `publicConfig`/`params` are the server-sanitized projections from
// lib/answer-types (answer keys stripped) — never the raw answer_config.
export interface KeypadProps<TAnswer> {
  publicConfig: Record<string, unknown>;
  params: Record<string, unknown>;
  value: TAnswer | null;
  onChange: (value: TAnswer) => void;
}
