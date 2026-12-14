import { type FormEvent, type ReactNode, useState } from "react";
import { z } from "zod";
import { ROLE_LABELS, type Role, ROLES } from "../../../../shared/roles.ts";
import { createUserSchema, updateUserSchema, type UserSummary } from "../../../../shared/user.ts";
import { ApiError, createUser, updateUser } from "../../api/users.ts";

interface Props {
  user?: UserSummary; // omitted when creating a new user
  isSelf: boolean; // the admin editing themselves
  onSaved: () => void;
  onCancel: () => void;
}

type Errors = Record<string, string[] | undefined>;

// Creates a user, or edits one when `user` is given (shown in a Modal on Brugere). The username and
// password are only set on creation, like SCP: the username is fixed afterwards, and a new password
// goes through ResetPasswordForm.
export function UserForm({ user, isSelf, onSaved, onCancel }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [role, setRole] = useState<Role>(user?.role ?? "seller");
  const [isActive, setIsActive] = useState(user?.isActive ?? true);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage("");

    // Same rules as the server (shared/user.ts), so mistakes show before anything is sent.
    const result = user
      ? updateUserSchema.safeParse({ displayName, role, isActive })
      : createUserSchema.safeParse({ username, password, displayName, role });
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});

    setPending(true);
    try {
      if (user) await updateUser(user.id, result.data);
      else await createUser(result.data as z.infer<typeof createUserSchema>);
      onSaved();
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      setErrors(error.fields);
      // A message under a field is enough; otherwise (e.g. "Du kan ikke deaktivere dig selv") show it below.
      if (Object.keys(error.fields).length === 0) setMessage(error.message);
      setPending(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <Field label="Navn" error={errors.displayName}>
        <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} autoFocus />
      </Field>
      {!user && (
        <Field label="Brugernavn" error={errors.username} hint="Bruges til at logge ind. Kan ikke ændres bagefter.">
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="off" />
        </Field>
      )}
      {!user && (
        <Field label="Adgangskode" error={errors.password} hint="Mindst 8 tegn.">
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </Field>
      )}
      {/* The admin can't change their own role or deactivate themselves (the server refuses it too). */}
      <Field label="Rolle" error={errors.role} hint={isSelf ? "Du kan ikke ændre din egen rolle." : undefined}>
        <select value={role} onChange={(e) => setRole(e.target.value as Role)} disabled={isSelf}>
          {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
        </select>
      </Field>
      {user && !isSelf && (
        <label className="checkbox">
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
          Aktiv <span className="hint">(en deaktiveret bruger kan ikke logge ind)</span>
        </label>
      )}
      {message && <p className="form-error">{message}</p>}
      <div className="form-actions">
        <button type="submit" className="button" disabled={pending}>
          {pending ? "Gemmer…" : user ? "Gem" : "Opret bruger"}
        </button>
        <button type="button" className="button-secondary" onClick={onCancel}>Annullér</button>
      </div>
    </form>
  );
}

// A label with its input, a hint and the first error.
export function Field({ label, error, hint, children }: { label: string; error?: string[]; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      {label}
      {children}
      {hint && <span className="hint">{hint}</span>}
      {error && <span className="field-error">{error[0]}</span>}
    </label>
  );
}
