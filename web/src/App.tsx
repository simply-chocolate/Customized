import { Navigate, Route, Routes } from "react-router";
import { DesktopLayout } from "./components/shell/DesktopLayout.tsx";
import { HomePage } from "./pages/HomePage.tsx";
import { NewCasePage } from "./pages/NewCasePage.tsx";

// Which page is shown for which URL. Every page sits inside DesktopLayout (the top bar).
export function App() {
  return (
    <Routes>
      <Route element={<DesktopLayout />}>
        <Route index element={<HomePage />} />
        <Route path="ny-sag" element={<NewCasePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
