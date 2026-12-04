import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Runs once on page load: if a token is saved, get the user from the backend
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get("/auth/profile");
        setUser(res.data.data);
     } catch (error) {
  // Only an invalid/expired token should log the user out
  if (error.response?.status === 401) {
    localStorage.removeItem("token");
  }
} finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    localStorage.setItem("token", res.data.token);
    setUser(res.data.data);
  };

  const register = async (name, email, password) => {
    await api.post("/auth/register", { name, email, password });
  };
  const googleLogin = async (credential) => {
    const res = await api.post("/auth/google", { credential });
    localStorage.setItem("token", res.data.token);
    setUser(res.data.data);
  };
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };
  const updateUser = (newUser) => setUser(newUser);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        googleLogin,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
