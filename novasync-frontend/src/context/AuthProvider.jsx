import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import API from "../services/api";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading]=useState(true);

  // The server sets an httpOnly cookie on login/register; we only keep the user object.
  const login = async (email, password) => {
    const res = await API.post("/auth/login", { email, password });
    try {
      const meRes = await API.get("/auth/me");
      setUser(meRes.data.user);
    } catch {
      setUser(res.data);
    }
  };

  const register = async (data) => {
    const res = await API.post("/auth/register", data);
    try {
      const meRes = await API.get("/auth/me");
      setUser(meRes.data.user);
    } catch {
      setUser(res.data);
    }
  };

  const logout = async () => {
    try {
      await API.post("/auth/logout");
    } catch {
      // Cookie may already be gone; clear local state regardless.
    }
    setUser(null);
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await API.get("/auth/me");
        setUser(res.data.user);
      } catch {
        setUser(null); // not logged in, or session expired
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
