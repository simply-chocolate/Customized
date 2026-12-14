import { useCallback, useEffect, useState } from "react";
import type { UserSummary } from "../../../shared/user.ts";
import { ApiError } from "../api/client.ts";
import { fetchUsers } from "../api/users.ts";
import { useAuth } from "../auth/AuthContext.tsx";
import { Modal } from "../components/ui/Modal.tsx";
import { ResetPasswordForm } from "../components/users/ResetPasswordForm.tsx";
import { UserForm } from "../components/users/UserForm.tsx";
import { UserTable } from "../components/users/UserTable.tsx";
import "./UsersPage.css";

// Which form is open in the Modal, if any.
type Panel = { kind: "create" } | { kind: "edit"; user: UserSummary } | { kind: "password"; user: UserSummary } | null;

// Brugere (admin only, like SCP's before SimplyOS): create sellers and designers, change their role,
// deactivate them and give them a new password. Users aren't deleted: deactivate them instead,
// so the cases they worked on keep pointing at them.
export function UsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<UserSummary[]>();
  const [error, setError] = useState("");
  const [panel, setPanel] = useState<Panel>(null);
  const close = useCallback(() => setPanel(null), []);

  const load = useCallback(() => {
    fetchUsers()
      .then((list) => {
        setUsers(list);
        setError("");
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Kunne ikke hente brugerne."));
  }, []);

  useEffect(load, [load]);

  // After a save: fetch the list again and close the form.
  function saved() {
    load();
    close();
  }

  return (
    <section className="users-page">
      <div className="page-header">
        <h1>Brugere</h1>
        <button type="button" className="button" onClick={() => setPanel({ kind: "create" })}>+ Opret bruger</button>
      </div>
      <p className="hint">
        Sælgere opretter sager, designeren registrerer varenummeret, og administratorer styrer brugerne og kan alt. Brugere slettes ikke:
        deaktivér dem i stedet.
      </p>

      {error && <p className="form-error">{error}</p>}
      {!users && !error && <p>Indlæser…</p>}
      {users && (
        <UserTable
          users={users}
          onEdit={(user) => setPanel({ kind: "edit", user })}
          onResetPassword={(user) => setPanel({ kind: "password", user })}
        />
      )}

      {panel?.kind === "create" && (
        <Modal title="Opret bruger" onClose={close}>
          <UserForm isSelf={false} onSaved={saved} onCancel={close} />
        </Modal>
      )}
      {panel?.kind === "edit" && (
        <Modal title={`Redigér ${panel.user.displayName}`} onClose={close}>
          <UserForm user={panel.user} isSelf={panel.user.id === me?.id} onSaved={saved} onCancel={close} />
        </Modal>
      )}
      {panel?.kind === "password" && (
        <Modal title={`Ny adgangskode til ${panel.user.displayName}`} onClose={close}>
          <ResetPasswordForm user={panel.user} onSaved={saved} onCancel={close} />
        </Modal>
      )}
    </section>
  );
}
