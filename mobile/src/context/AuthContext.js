import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const savedPartner = await AsyncStorage.getItem("partner");
      if (savedPartner) setPartner(JSON.parse(savedPartner));
      setLoading(false);
    })();
  }, []);

  async function login(email, password) {
    const result = await api.login({ email, password });
    await AsyncStorage.setItem("token", result.token);
    await AsyncStorage.setItem("partner", JSON.stringify(result.partner));
    setPartner(result.partner);
  }

  async function logout() {
    await AsyncStorage.multiRemove(["token", "partner"]);
    setPartner(null);
  }

  return (
    <AuthContext.Provider value={{ partner, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
