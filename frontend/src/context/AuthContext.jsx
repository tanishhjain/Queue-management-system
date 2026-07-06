import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios.js";

const AuthContext = createContext(null);

const TOKEN_KEY = "queue_auth_token";
const MANAGER_KEY = "queue_auth_manager";

export function AuthProvider({ children }) {
  const [manager, setManager] = useState(() => {
    const stored = localStorage.getItem(MANAGER_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setIsLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then(({ data }) => {
        setManager(data.manager);
        localStorage.setItem(MANAGER_KEY, JSON.stringify(data.manager));
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(MANAGER_KEY);
        setManager(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(MANAGER_KEY, JSON.stringify(data.manager));
    setManager(data.manager);
  };

  const register = async (name, email, password) => {
    const { data } = await api.post("/auth/register", { name, email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(MANAGER_KEY, JSON.stringify(data.manager));
    setManager(data.manager);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(MANAGER_KEY);
    setManager(null);
  };

  return (
    <AuthContext.Provider value={{ manager, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
