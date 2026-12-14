import { useNavigate } from "react-router";
import { useAuth } from "../../auth/AuthContext.tsx";

export function LogoutButton() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <button type="button" className="logout-button" onClick={() => logout().then(() => navigate("/login", { replace: true }))}>
      Log ud
    </button>
  );
}
