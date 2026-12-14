import { Navigate, Outlet, useLocation } from "react-router";
import type { Permission } from "../../../../shared/roles.ts";
import { useAuth } from "../../auth/AuthContext.tsx";
import { can } from "../../auth/permissions.ts";

interface Props {
  // If set, the page also needs this permission. Without it, any logged-in user gets in.
  permission?: Permission;
}

// Wraps the pages that need a login (like SCP). Not logged in: off to /login, remembering
// the page you wanted, so the login can send you back there.
export function RequireAuth({ permission }: Props) {
  const { user, serverError } = useAuth();
  const location = useLocation();

  if (serverError) return <p className="content">Kunne ikke kontakte serveren. Prøv at genindlæse siden.</p>;
  if (user === undefined) return <p className="content">Indlæser…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  // Logged in, but not allowed (e.g. a designer typing /brugere in the address bar).
  if (permission && !can(user, permission)) return <p>Du har ikke adgang til denne side.</p>;

  return <Outlet />;
}
