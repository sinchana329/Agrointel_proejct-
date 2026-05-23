import React, { createContext, useContext, useMemo, useState } from "react";
import { User, api, getToken, setToken } from "../api/client";

type AuthContextValue = {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const saved = localStorage.getItem("agrointel_user");
  const [user, setUser] = useState<User | null>(saved ? JSON.parse(saved) : null);

  const persist = (token: string, u: User) => {
    setToken(token);
    setUser(u);
    localStorage.setItem("agrointel_user", JSON.stringify(u));
  };

  const value = useMemo(
    () => ({
      user,
      login: async (email: string, password: string) => {
        const res = await api.login({ email, password });
        persist(res.access_token, res.user);
      },
      register: async (name: string, email: string, password: string) => {
        const res = await api.register({ name, email, password });
        persist(res.access_token, res.user);
      },
      logout: () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem("agrointel_user");
      },
    }),
    [user]
  );

  const hasToken = !!getToken();
  if (hasToken && !user) {
    // token without user snapshot — still allow routes; pages will refetch
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
