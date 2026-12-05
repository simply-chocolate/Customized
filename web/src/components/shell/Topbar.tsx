import type { ReactNode } from "react";
import "./Topbar.css";

// The app's top bar with its name. The layout passes the tabs in as children.
export function Topbar({ children }: { children?: ReactNode }) {
  return (
    <header className="topbar">
      <span className="brand">Custom Branding</span>
      {children}
    </header>
  );
}
