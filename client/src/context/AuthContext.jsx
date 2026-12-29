import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, setAccessToken } from "../services/api.js";

const AuthContext = createContext(null);
let bootstrapPromise;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    bootstrapPromise ||= (async () => {
      try {
        const { data } = await api.post("/auth/refresh-token");
        setAccessToken(data.accessToken);
        const profile = await api.get("/auth/me");
        return profile.data.user;
      } catch {
        setAccessToken(null);
        return null;
      }
    })().finally(() => { bootstrapPromise = null; });
    bootstrapPromise.then((nextUser) => {
      if (active) { setUser(nextUser); setLoading(false); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const expire = () => { setAccessToken(null); setUser(null); };
    window.addEventListener("auth:expired", expire);
    return () => window.removeEventListener("auth:expired", expire);
  }, []);

  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    try { await api.post("/auth/logout"); }
    finally { setAccessToken(null); setUser(null); }
  }

  const value = useMemo(() => ({ user, loading, login, logout, setUser }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
