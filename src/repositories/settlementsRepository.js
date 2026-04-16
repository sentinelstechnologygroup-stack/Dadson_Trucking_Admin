// src/repositories/settlementsRepository.js
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

function normalizeSettlement(docSnap) {
  const data = docSnap.data() || {};
  return {
    id: docSnap.id,
    customerId: data.customerId || "",
    loadNumber: data.loadNumber || "",
    driverName: data.driverName || "",
    status: data.status || "",
    grossAmount:
      typeof data.grossAmount === "number" ? data.grossAmount : Number(data.grossAmount ?? 0),
    netAmount:
      typeof data.netAmount === "number" ? data.netAmount : Number(data.netAmount ?? 0),
    updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || data.updatedAt || null,
  };
}

export const settlementsRepository = {
  subscribeSettlementsByCustomer(customerId, callback) {
    const q = query(
      collection(db, "settlements"),
      where("customerId", "==", customerId),
      orderBy("updatedAt", "desc"),
    );

    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(normalizeSettlement));
    });
  },
};