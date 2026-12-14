import { type FormEvent, useState } from "react";
import { z } from "zod";
import { resetPasswordSchema, type UserSummary } from "../../../../shared/user.ts";
import { ApiError } from "../../api/client.ts";
import { resetPassword } from "../../api/users.ts";
import { Field } from "../ui/Field.tsx";

interface Props {
  user: UserSummary;
  onSaved: () => void;
  onCancel: () => void;
}

// The admin sets a new password, e.g. when someone has forgotten theirs (shown in a Modal on Brugere).
export function ResetPasswordForm({ user, onSaved, onCancel }: Props) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string[] | undefined>();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = resetPasswordSchema.safeParse({ password });
    if (!result.success) {
      setError(z.flattenError(result.error).fieldErrors.password);
      return;
    }

    setPending(true);
    try {
      await resetPassword(user.id, result.data.password);
      onSaved();
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      setError(e.fields.password ?? [e.message]);
      setPending(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <p className="hint">{user.displayName} bliver logget ud på alle enheder.</p>
      <Field label="Ny adgangskode" error={error} hint="Mindst 8 tegn.">
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" autoFocus />
      </Field>
      <div className="form-actions">
        <button type="submit" className="button" disabled={pending}>{pending ? "Gemmer…" : "Gem"}</button>
        <button type="button" className="button-secondary" onClick={onCancel}>Annullér</button>
      </div>
    </form>
  );
}
