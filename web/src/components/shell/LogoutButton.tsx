import { useAuth } from "../../auth/AuthContext.tsx";

export function LogoutButton() {
  const { logout } = useAuth();

  return (
    <button type="button" className="logout-button" onClick={logout}>
      Log ud
    </button>
  );
}
