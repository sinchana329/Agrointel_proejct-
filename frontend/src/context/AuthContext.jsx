import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("agrointel_token");
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then((res) =>
        setUser({
          id: res.data.id,
          full_name: res.data.name,
          email: res.data.email,
        })
      )
      .catch(() => localStorage.removeItem("agrointel_token"))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    localStorage.setItem("agrointel_token", res.data.access_token);
    setUser({
      id: res.data.user.id,
      full_name: res.data.user.name,
      email: res.data.user.email,
    });
    return res.data;
  };

  const register = async (data) => {
    const res = await authApi.register(data);
    localStorage.setItem("agrointel_token", res.data.access_token);
    setUser({
      id: res.data.user.id,
      full_name: res.data.user.name,
      email: res.data.user.email,
    });
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem("agrointel_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
