import { Navigate, Route, Routes } from "react-router";
import { DesktopLayout } from "./components/shell/DesktopLayout.tsx";
import { RequireAuth } from "./components/shell/RequireAuth.tsx";
import { HomePage } from "./pages/HomePage.tsx";
import { LoginPage } from "./pages/LoginPage.tsx";
import { NewCasePage } from "./pages/NewCasePage.tsx";
import { UsersPage } from "./pages/UsersPage.tsx";

// Which page is shown for which URL. /login is open; every other page needs a login
// (RequireAuth) and sits inside DesktopLayout (the top bar). Some pages also need a permission,
// the same one the server checks on their API.
export function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<DesktopLayout />}>
          <Route index element={<HomePage />} />
          <Route element={<RequireAuth permission="cases.create" />}>
            <Route path="ny-sag" element={<NewCasePage />} />
          </Route>
          <Route element={<RequireAuth permission="users.manage" />}>
            <Route path="brugere" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
