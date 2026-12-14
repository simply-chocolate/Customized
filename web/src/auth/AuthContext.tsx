import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import type { CurrentUser } from "../../../shared/user.ts";
import * as api from "../api/auth.ts";
import { ApiError } from "../api/client.ts";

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
    api.fetchMe()
      .then(setUser)
      .catch((error) => (error instanceof ApiError && error.status === 401 ? setUser(null) : setServerError(true)));
  }, []);

  async function login(username: string, password: string): Promise<string | null> {
    try {
      setUser(await api.login(username, password));
      return null;
    } catch (error) {
      if (error instanceof ApiError) return error.message;
      throw error;
    }
  }

  // A full page load to /login (not setUser(null) + navigate), so nothing from the last user is kept:
  // neither their data in memory nor the page they were on, which the next user would be sent back to.
  async function logout(): Promise<void> {
    await api.logout().catch(() => {}); // logged out on the server or not, the page goes to /login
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
