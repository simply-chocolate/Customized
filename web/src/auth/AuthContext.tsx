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
    fetch("/api/auth/me")
      .then(async (res) => setUser(res.ok ? await res.json() : null))
      .catch(() => setServerError(true));
  }, []);

  async function login(username: string, password: string): Promise<string | null> {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const body = await res.json();
      if (!res.ok) return body.error ?? "Login mislykkedes";
      setUser(body);
      return null;
    } catch {
      return "Serveren svarer ikke.";
    }
  }

  async function logout(): Promise<void> {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, serverError, login, logout }}>{children}</AuthContext.Provider>;
}

// Used by any component that needs the user: const { user } = useAuth();
export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside <AuthProvider>");
  return auth;
}
