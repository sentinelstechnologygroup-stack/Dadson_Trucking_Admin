// src/lib/AuthContext.jsx
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);

const STORAGE_KEY = "dadson_fleetops_auth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);

      if (raw) {
        const parsed = JSON.parse(raw);
        setUser(parsed);
      }
    } catch (error) {
      console.error("Failed to restore auth session:", error);
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsLoadingAuth(false);
    }
  }, []);

  function login(nextUser) {
    const normalizedUser = {
      id: nextUser?.id ?? "admin-local",
      name: nextUser?.name ?? "Dadson Admin",
      email: nextUser?.email ?? "admin@dadsonfleetops.local",
      role: nextUser?.role ?? "admin",
      companyId: nextUser?.companyId ?? "dadson-trucking",
    };

    setUser(normalizedUser);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedUser));
  }

  function logout() {
    setUser(null);
    window.localStorage.removeItem(STORAGE_KEY);
    window.location.assign("/login");
  }

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoadingAuth,
      isLoadingPublicSettings: false,
      authError: null,
      appPublicSettings: null,
      setUser,
      login,
      logout,
      navigateToLogin: () => {
        window.location.assign("/login");
      },
      checkAppState: async () => null,
    }),
    [user, isLoadingAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}