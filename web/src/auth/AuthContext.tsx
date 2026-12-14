import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import type { CurrentUser } from "../../../shared/user.ts";

interface Auth {
  user: CurrentUser | null | undefined; // undefined: still asking the server. null: not logged in.
  serverError: boolean;
  login(username: string, password: string): Promise<string | null>; // an error message, or null if it worked
  logout(): Promise<void>;
}

const AuthContext = createContext<Auth | null>(null);

// Knows who is logged in, for the whole app. Asks the server once when the app starts
// (the session cookie is sent automatically), and is updated on login and logout.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null | undefined>(undefined);
  const [serverError, setServerError] = useState(false);

  useEffect(() => {
    // Only 401 means "not logged in". Any other error (e.g. 500 when the database is down)
    // is a server problem, so the user isn't sent to a login that can't work anyway.
    fetch("/api/auth/me")
      .then(async (res) => {
        if (res.ok) setUser(await res.json());
        else if (res.status === 401) setUser(null);
        else setServerError(true);
      })
      .catch(() => setServerError(true));
  }, []);

  async function login(username: string, password: string): Promise<string | null> {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      // Check the status before reading the body: a 500 from Oak isn't JSON.
      if (res.status === 400 || res.status === 401) return (await res.json()).error ?? "Login mislykkedes";
      if (!res.ok) return "Der skete en fejl på serveren. Prøv igen senere.";
      setUser(await res.json());
      return null;
    } catch {
      return "Serveren svarer ikke.";
    }
  }

  // A full page load to /login (not setUser(null) + navigate), so nothing from the last user is kept:
  // neither their data in memory nor the page they were on, which the next user would be sent back to.
  async function logout(): Promise<void> {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    location.replace("/login");
  }

  return <AuthContext.Provider value={{ user, serverError, login, logout }}>{children}</AuthContext.Provider>;
}

// Used by any component that needs the user: const { user } = useAuth();
export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside <AuthProvider>");
  return auth;
}
