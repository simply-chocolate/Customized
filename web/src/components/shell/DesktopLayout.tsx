import { NavLink, Outlet } from "react-router";
import { Topbar } from "./Topbar.tsx";

// The tabs in the top bar. A new page = a route in App.tsx + a line here.
const NAV = [
  { to: "/", label: "Forside" },
  { to: "/ny-sag", label: "Ny sag" },
];

// The frame around every page: top bar on top, the current page below (<Outlet />).
export function DesktopLayout() {
  return (
    <>
      <Topbar>
        <nav>
          {NAV.map((item) => (
            // NavLink adds class="active" on the current page; `end` so "/" isn't active on every page.
            <NavLink key={item.to} to={item.to} end>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </Topbar>
      <main className="content">
        <Outlet />
      </main>
    </>
  );
}
