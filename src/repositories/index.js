// src/repositories/index.js
import {
  collection,
  getDocs,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  serverTimestamp,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

const COMPANY_ID = "dadson-dev";

/**
 * DRIVERS
 */
export const driversRepository = {
  async list() {
    const q = query(
      collection(db, "drivers"),
      where("companyId", "==", COMPANY_ID)
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  },

  async getById(id) {
    const ref = doc(db, "drivers", id);
    const snap = await getDoc(ref);
    return { id: snap.id, ...snap.data() };
  },

  async create(data) {
    const ref = await addDoc(collection(db, "drivers"), {
      ...data,
      companyId: COMPANY_ID,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return ref.id;
  },

  async update(id, data) {
    const ref = doc(db, "drivers", id);
    await updateDoc(ref, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  },
};

/**
 * LOADS
 */
export const loadsRepository = {
  async list() {
    const q = query(
      collection(db, "loads"),
      where("companyId", "==", COMPANY_ID)
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  },

  async getById(id) {
    const ref = doc(db, "loads", id);
    const snap = await getDoc(ref);
    return { id: snap.id, ...snap.data() };
  },

  async create(data) {
    const ref = await addDoc(collection(db, "loads"), {
      ...data,
      companyId: COMPANY_ID,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return ref.id;
  },

  async update(id, data) {
    const ref = doc(db, "loads", id);
    await updateDoc(ref, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  },
};