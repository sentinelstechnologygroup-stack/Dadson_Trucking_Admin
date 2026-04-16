// src/repositories/fleetops/sessionRepository.js
import { doc, getDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "@/lib/firebase";

export async function getCurrentSessionUser() {
  const auth = getAuth();
  const authUser = auth.currentUser;
  if (!authUser) return null;

  const userDoc = await getDoc(doc(db, "users", authUser.uid)).catch(() => null);
  const profile = userDoc?.exists() ? userDoc.data() : {};

  return {
    uid: authUser.uid,
    email: authUser.email || profile.email || "",
    fullName: profile.fullName || profile.full_name || authUser.displayName || "Admin",
    role: profile.role || "read_only",
  };
}
