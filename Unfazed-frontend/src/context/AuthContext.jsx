import { createContext, useContext, useState, useEffect } from "react";
import axiosInstance from "../api/axiosInstance";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [therapist, setTherapist] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem("unfazed_token");
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await axiosInstance.get("/auth/me");
        setTherapist(data.therapist);
      } catch {
        localStorage.removeItem("unfazed_token");
        setTherapist(null);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const login = async (email, password) => {
    const { data } = await axiosInstance.post("/auth/login", {
      email,
      password,
    });
    localStorage.setItem("unfazed_token", data.token);
    setTherapist(data.therapist);
    return data.therapist;
  };

  const register = async (payload) => {
    const { data } = await axiosInstance.post("/auth/register", payload);
    localStorage.setItem("unfazed_token", data.token);
    setTherapist(data.therapist);
    return data.therapist;
  };

  const logout = () => {
    localStorage.removeItem("unfazed_token");
    setTherapist(null);
  };

  return (
    <AuthContext.Provider
      value={{ therapist, setTherapist, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
