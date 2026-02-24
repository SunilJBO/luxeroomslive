"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

interface User {
  _id: string;
  name: string;
  role: string;
  assignedHotelIds?: string[];
}

interface SessionContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (pin: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextType>({
  user: null,
  token: null,
  isLoading: true,
  login: async () => ({ success: false }),
  logout: async () => {},
});

const STORAGE_KEY = "luxeroomslive_token";

export function SessionProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setToken(localStorage.getItem(STORAGE_KEY));
    setMounted(true);
  }, []);

  const sessionUser = useQuery(
    api.auth.validateSession,
    mounted && token ? { token } : "skip"
  );

  const loginMutation = useMutation(api.auth.login);
  const logoutMutation = useMutation(api.auth.logout);

  const login = useCallback(
    async (pin: string) => {
      const result = await loginMutation({ pin });
      if (result.success && "token" in result) {
        localStorage.setItem(STORAGE_KEY, result.token);
        setToken(result.token);
        return { success: true };
      }
      return { success: false, error: "error" in result ? result.error : "Login failed" };
    },
    [loginMutation]
  );

  const logout = useCallback(async () => {
    if (token) {
      await logoutMutation({ token });
      localStorage.removeItem(STORAGE_KEY);
      setToken(null);
    }
  }, [token, logoutMutation]);

  const isLoading = !mounted || (token !== null && sessionUser === undefined);

  return (
    <SessionContext.Provider
      value={{
        user: (sessionUser as User) ?? null,
        token,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
