import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import * as SecureStore from "expo-secure-store";
import type { AuthUser } from "@/types";
import { setAuthToken, setUnauthorizedHandler } from "@/api/client";
import { clearCache } from "@/lib/cache";

/**
 * Auth state for the mobile app. Unlike the web app (localStorage), the JWT is
 * kept in the device keychain/keystore via expo-secure-store — appropriate for
 * medical data. The token is mirrored into the Axios client on load and on login.
 */

const KEY = "auth_user";

interface AuthContextType {
  user: AuthUser | null;
  /** true while restoring a saved session on launch */
  initializing: boolean;
  signIn: (user: AuthUser) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [initializing, setInitializing] = useState(true);

  const signOut = useCallback(async () => {
    setUser(null);
    setAuthToken(null);
    await SecureStore.deleteItemAsync(KEY);
    await clearCache();
  }, []);

  const signIn = useCallback(async (u: AuthUser) => {
    setAuthToken(u.token);
    setUser(u);
    await SecureStore.setItemAsync(KEY, JSON.stringify(u));
  }, []);

  // Restore any saved session on first launch.
  useEffect(() => {
    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(KEY);
        if (raw) {
          const saved = JSON.parse(raw) as AuthUser;
          if (saved?.token) {
            setAuthToken(saved.token);
            setUser(saved);
          }
        }
      } catch {
        // corrupt/missing — start signed out
      } finally {
        setInitializing(false);
      }
    })();
  }, []);

  // When any request returns 401, drop the session so the user is sent to login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      void signOut();
    });
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  return (
    <AuthContext.Provider value={{ user, initializing, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
