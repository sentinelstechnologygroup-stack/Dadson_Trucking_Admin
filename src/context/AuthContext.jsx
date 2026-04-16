// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isBootstrapped, setIsBootstrapped] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (!firebaseUser) {
        setProfile(null);
        setIsBootstrapped(true);
        return;
      }

      const userRef = doc(db, "users", firebaseUser.uid);
      const snap = await getDoc(userRef);

      if (!snap.exists()) {
        await setDoc(
          userRef,
          {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            role: "admin",
            companyId: "dadson-dev",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }

      const refreshed = await getDoc(userRef);
      setProfile(refreshed.exists() ? refreshed.data() : null);

      setIsBootstrapped(true);
    });

    return () => unsubscribe();
  }, []);

  async function login({ email, password }) {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error.message || "Login failed",
      };
    }
  }

  async function logout() {
    await signOut(auth);
  }

  const value = useMemo(() => {
    return {
      user,
      profile,
      isAuthenticated: !!user,
      isBootstrapped,
      login,
      logout,
    };
  }, [user, profile, isBootstrapped]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}