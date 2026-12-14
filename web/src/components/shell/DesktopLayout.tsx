import { NavLink, Outlet } from "react-router";
import type { Permission } from "../../../../shared/roles.ts";
import { useAuth } from "../../auth/AuthContext.tsx";
import { can } from "../../auth/permissions.ts";
import { LogoutButton } from "./LogoutButton.tsx";
import { Topbar } from "./Topbar.tsx";

// The tabs in the top bar. A new page = a route in App.tsx + a line here. A tab with a permission
// is only shown to users who have it; App.tsx guards the page with the same permission.
const NAV: { to: string; label: string; permission?: Permission }[] = [
  { to: "/", label: "Forside" },
  { to: "/ny-sag", label: "Ny sag", permission: "cases.create" },
  { to: "/brugere", label: "Brugere", permission: "users.manage" },
];

// The frame around every page: top bar on top, the current page below (<Outlet />).
export function DesktopLayout() {
  const { user } = useAuth();

  return (
    <>
      <Topbar>
        <nav>
          {NAV.filter((item) => !item.permission || can(user, item.permission)).map((item) => (
            // NavLink adds class="active" on the current page; `end` so "/" isn't active on every page.
            <NavLink key={item.to} to={item.to} end>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <span className="topbar-user">{user?.displayName}</span>
        <LogoutButton />
      </Topbar>
      <main className="content">
        <Outlet />
      </main>
    </>
  );
}
