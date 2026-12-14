import { type FormEvent, useState } from "react";
import { z } from "zod";
import { briefSchema } from "../../../shared/brief.ts";
import { createCase } from "../api/cases.ts";
import { ApiError } from "../api/client.ts";
import { Field } from "./ui/Field.tsx";

const empty = { customerName: "", product: "", quantity: "", packaging: "", deliveryDate: "" };
type FieldName = keyof typeof empty;

const fields: { name: FieldName; label: string; type: string }[] = [
  { name: "customerName", label: "Kunde", type: "text" },
  { name: "product", label: "Produkt", type: "text" },
  { name: "quantity", label: "Antal", type: "number" },
  { name: "packaging", label: "Emballage", type: "text" },
  { name: "deliveryDate", label: "Leveringsdato", type: "date" },
];

export function BriefForm() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage("");

    // Same rules as the server (shared/brief.ts), so mistakes show before anything is sent.
    const result = briefSchema.safeParse({ ...values, quantity: Number(values.quantity) });
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});

    try {
      const created = await createCase(result.data);
      setValues(empty);
      setMessage(`Sag #${created.id} oprettet.`);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      setErrors(error.fields);
      setMessage(`Sagen blev ikke oprettet: ${error.message}`);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {fields.map((f) => (
        <Field key={f.name} label={f.label} error={errors[f.name]}>
          <input type={f.type} value={values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
        </Field>
      ))}
      <div className="form-actions">
        <button type="submit" className="button">Opret sag</button>
      </div>
      {message && <p>{message}</p>}
    </form>
  );
}
