import { type FormEvent, useState } from "react";
import { z } from "zod";
import { briefSchema } from "../../../shared/brief.ts";

const empty = { customerName: "", product: "", quantity: "", packaging: "", deliveryDate: "" };
type Field = keyof typeof empty;

const fields: { name: Field; label: string; type: string }[] = [
  { name: "customerName", label: "Kunde", type: "text" },
  { name: "product", label: "Produkt", type: "text" },
  { name: "quantity", label: "Antal", type: "number" },
  { name: "packaging", label: "Emballage", type: "text" },
  { name: "deliveryDate", label: "Leveringsdato", type: "date" },
];

export function BriefForm() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<Field, string[]>>>({});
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
      const res = await fetch("/api/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      // Check the status before reading the body: a 500 from Oak isn't JSON.
      if (res.status === 401) {
        setMessage("Du er ikke længere logget ind. Genindlæs siden og log ind igen.");
        return;
      }
      if (res.status === 403) {
        setMessage("Du har ikke adgang til at oprette sager.");
        return;
      }
      if (res.status === 400) {
        setErrors((await res.json()).fields ?? {});
        setMessage("Sagen blev ikke oprettet.");
        return;
      }
      if (!res.ok) {
        setMessage("Der skete en fejl på serveren. Sagen blev ikke oprettet.");
        return;
      }
      const created = await res.json();
      setValues(empty);
      setMessage(`Sag #${created.id} oprettet.`);
    } catch {
      setMessage("Serveren svarer ikke.");
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {fields.map((f) => (
        <label key={f.name} style={{ display: "block", marginBottom: 12 }}>
          {f.label}
          <br />
          <input
            type={f.type}
            value={values[f.name]}
            onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
          />
          {errors[f.name] && <div style={{ color: "crimson" }}>{errors[f.name]![0]}</div>}
        </label>
      ))}
      <button type="submit">Opret sag</button>
      {message && <p>{message}</p>}
    </form>
  );
}
