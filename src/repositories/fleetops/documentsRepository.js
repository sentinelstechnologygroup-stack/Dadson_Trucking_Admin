// src/repositories/fleetops/documentsRepository.js

import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

const documentsRef = collection(db, "documents");

function toIso(value) {
  if (!value) return null;
  if (typeof value?.toDate === "function") return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  return typeof value === "string" ? value : null;
}

function normalize(docSnap) {
  const data = typeof docSnap.data === "function" ? docSnap.data() : docSnap;
  const id = typeof docSnap.data === "function" ? docSnap.id : docSnap.id;

  return {
    id,
    companyId: data.companyId || "dadson-dev",
    loadId: data.loadId || "",
    loadNumber: data.loadNumber || "",
    driverId: data.driverId || "",
    driverName: data.driverName || "",
    customerId: data.customerId || "",
    customerName: data.customerName || "",
    type: data.type || "",
    status: data.status || "pending",
    fileName: data.fileName || "",
    fileUrl: data.fileUrl || "",
    reviewerNotes: data.reviewerNotes || "",
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

async function readCollection(q, mapper) {
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapper(d));
}

export async function listDocuments() {
  return readCollection(
    query(documentsRef, orderBy("updatedAt", "desc")),
    normalize,
  );
}

export function subscribeDocuments(callback) {
  return onSnapshot(
    query(documentsRef, orderBy("updatedAt", "desc")),
    (snap) => {
      callback(snap.docs.map(normalize));
    },
  );
}

export function subscribeDocumentsByCustomer(customerId, callback) {
  return onSnapshot(
    query(
      documentsRef,
      where("customerId", "==", customerId),
      orderBy("updatedAt", "desc"),
    ),
    (snap) => {
      callback(snap.docs.map(normalize));
    },
  );
}

export function subscribeDocumentsByLoad(loadId, callback) {
  return onSnapshot(
    query(
      documentsRef,
      where("loadId", "==", loadId),
      orderBy("updatedAt", "desc"),
    ),
    (snap) => {
      callback(snap.docs.map(normalize));
    },
  );
}

export async function createDocument(payload) {
  return addDoc(documentsRef, {
    companyId: payload.companyId || "dadson-dev",
    loadId: payload.loadId || "",
    loadNumber: payload.loadNumber || "",
    driverId: payload.driverId || "",
    driverName: payload.driverName || "",
    customerId: payload.customerId || "",
    customerName: payload.customerName || "",
    type: payload.type || "",
    status: payload.status || "pending",
    fileName: payload.fileName || "",
    fileUrl: payload.fileUrl || "",
    reviewerNotes: payload.reviewerNotes || "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateDocument(id, payload) {
  return updateDoc(doc(db, "documents", id), {
    ...payload,
    updatedAt: serverTimestamp(),
  });
}

export async function getDocumentsViewModel() {
  const documents = await listDocuments();

  const pending = documents.filter(
    (item) => String(item.status || "").toLowerCase() === "pending",
  );
  const approved = documents.filter(
    (item) => String(item.status || "").toLowerCase() === "approved",
  );
  const rejected = documents.filter(
    (item) => String(item.status || "").toLowerCase() === "rejected",
  );

  const byType = documents.reduce((acc, item) => {
    const key = item.type || "other";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return {
    documents,
    metrics: {
      total: documents.length,
      pending: pending.length,
      approved: approved.length,
      rejected: rejected.length,
      byType,
    },
  };
}

export const documentsRepository = {
  listDocuments,
  subscribeDocuments,
  subscribeDocumentsByCustomer,
  subscribeDocumentsByLoad,
  createDocument,
  updateDocument,
  getDocumentsViewModel,
};