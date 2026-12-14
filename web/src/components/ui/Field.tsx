import type { ReactNode } from "react";

interface Props {
  label: string;
  error?: string[]; // from z.flattenError or the server's fields; the first is shown
  hint?: string;
  children: ReactNode; // the input or select
}

// A form field: label, input, hint and error, the same in every form. Styled by .field in index.css.
export function Field({ label, error, hint, children }: Props) {
  return (
    <label className="field">
      {label}
      {children}
      {hint && <span className="hint">{hint}</span>}
      {error && <span className="field-error">{error[0]}</span>}
    </label>
  );
}
