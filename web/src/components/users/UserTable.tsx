import { ROLE_LABELS } from "../../../../shared/roles.ts";
import type { UserSummary } from "../../../../shared/user.ts";

interface Props {
  users: UserSummary[];
  onEdit: (user: UserSummary) => void;
  onResetPassword: (user: UserSummary) => void;
}

export function UserTable({ users, onEdit, onResetPassword }: Props) {
  return (
    <table className="user-table">
      <thead>
        <tr>
          <th>Navn</th>
          <th>Rolle</th>
          <th>Status</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr key={user.id} className={user.isActive ? undefined : "row-inactive"}>
            <td>
              <div className="user-name">{user.displayName}</div>
              <div className="hint">{user.username}</div>
            </td>
            <td>
              <span className={`role-chip role-${user.role}`}>{ROLE_LABELS[user.role]}</span>
            </td>
            <td>
              <span className={user.isActive ? "badge badge-active" : "badge badge-inactive"}>
                {user.isActive ? "Aktiv" : "Deaktiveret"}
              </span>
            </td>
            <td className="row-actions">
              <button type="button" className="button-secondary" onClick={() => onResetPassword(user)}>Ny adgangskode</button>
              <button type="button" className="icon-button" onClick={() => onEdit(user)} title="Redigér" aria-label={`Redigér ${user.displayName}`}>
                ✎
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
