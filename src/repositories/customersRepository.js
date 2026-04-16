// src/repositories/customersRepository.js
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

const customersCollection = collection(db, "customers");

function normalizeCustomer(docSnap) {
  const data = docSnap.data() || {};

  return {
    id: docSnap.id,
    companyName: data.companyName || "",
    contactName: data.contactName || "",
    phone: data.phone || "",
    email: data.email || "",
    billingAddress: data.billingAddress || "",
    city: data.city || "",
    state: data.state || "",
    zip: data.zip || "",
    preferredPaymentTerms: data.preferredPaymentTerms || "",
    contractInformation: data.contractInformation || "",
    notes: data.notes || "",
    status: data.status || "active",
    activeLoadsCount: Number(data.activeLoadsCount ?? 0),
    completedLoadsCount: Number(data.completedLoadsCount ?? 0),
    createdAt: data.createdAt || null,
    updatedAt: data.updatedAt || null,
  };
}

export const customersRepository = {
  subscribeCustomers(callback) {
    const q = query(customersCollection, orderBy("companyName", "asc"));
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(normalizeCustomer));
    });
  },

  async createCustomer(payload) {
    return addDoc(customersCollection, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  },

  async updateCustomer(customerId, payload) {
    return updateDoc(doc(db, "customers", customerId), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  },
};