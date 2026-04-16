// src/repositories/documentsRepository.js
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

function normalizeDocument(docSnap) {
  const data = docSnap.data() || {};
  return {
    id: docSnap.id,
    customerId: data.customerId || "",
    loadNumber: data.loadNumber || "",
    driverName: data.driverName || "",
    type: data.type || "",
    status: data.status || "",
    fileName: data.fileName || "",
    updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || data.updatedAt || null,
  };
}

export const documentsRepository = {
  subscribeDocumentsByCustomer(customerId, callback) {
    const q = query(
      collection(db, "documents"),
      where("customerId", "==", customerId),
      orderBy("updatedAt", "desc"),
    );

    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(normalizeDocument));
    });
  },
};