// src/repositories/loadsRepository.js
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

function toIso(value) {
  if (!value) return null;
  if (typeof value?.toDate === "function") return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  return typeof value === "string" ? value : null;
}

function normalizeLoad(docSnap) {
  const data = docSnap.data() || {};

  return {
    id: docSnap.id,
    loadNumber: data.loadNumber || "",
    customerId: data.customerId || "",
    customerName: data.customerName || "",
    customerRef: data.customerRef || "",
    driverId: data.driverId || "",
    driverName: data.driverName || "",
    status: data.status || "assigned",
    originCity: data.originCity || "",
    originState: data.originState || "",
    destinationCity: data.destinationCity || "",
    destinationState: data.destinationState || "",
    pickupDate: toIso(data.pickupDate),
    deliveryDate: toIso(data.deliveryDate),
    rate:
      typeof data.rate === "number"
        ? data.rate
        : data.rate === "" || data.rate == null
          ? null
          : Number(data.rate),
    miles:
      typeof data.miles === "number"
        ? data.miles
        : data.miles === "" || data.miles == null
          ? null
          : Number(data.miles),
    commodity: data.commodity || "",
    weight: data.weight || "",
    notes: data.notes || "",
    hasBol: Boolean(data.hasBol),
    hasPod: Boolean(data.hasPod),
    hasDriverSignature: Boolean(data.hasDriverSignature),
    hasReceiverSignature: Boolean(data.hasReceiverSignature),
    issueCount: Number(data.issueCount ?? 0),
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

function stripUndefined(obj) {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined),
  );
}

export const loadsRepository = {
  subscribeLoads(callback) {
    const q = query(collection(db, "loads"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(normalizeLoad));
    });
  },

  subscribeLoadsByCustomer(customerId, callback) {
    const q = query(
      collection(db, "loads"),
      where("customerId", "==", customerId),
      orderBy("createdAt", "desc"),
    );

    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(normalizeLoad));
    });
  },

  async getById(id) {
    const snap = await getDoc(doc(db, "loads", id));
    if (!snap.exists()) return null;
    return normalizeLoad(snap);
  },

  async createLoad(payload) {
    return addDoc(collection(db, "loads"), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  },

  async updateLoad(id, payload) {
    const clean = stripUndefined({
      loadNumber: payload.loadNumber,
      customerId: payload.customerId,
      customerName: payload.customerName,
      customerRef: payload.customerRef,
      driverId: payload.driverId,
      driverName: payload.driverName,
      status: payload.status,
      originCity: payload.originCity,
      originState: payload.originState,
      destinationCity: payload.destinationCity,
      destinationState: payload.destinationState,
      pickupDate: payload.pickupDate || null,
      deliveryDate: payload.deliveryDate || null,
      rate:
        payload.rate === "" || payload.rate == null
          ? null
          : Number(payload.rate),
      miles:
        payload.miles === "" || payload.miles == null
          ? null
          : Number(payload.miles),
      commodity: payload.commodity,
      weight: payload.weight,
      notes: payload.notes,
      hasBol:
        typeof payload.hasBol === "boolean" ? payload.hasBol : undefined,
      hasPod:
        typeof payload.hasPod === "boolean" ? payload.hasPod : undefined,
      hasDriverSignature:
        typeof payload.hasDriverSignature === "boolean"
          ? payload.hasDriverSignature
          : undefined,
      hasReceiverSignature:
        typeof payload.hasReceiverSignature === "boolean"
          ? payload.hasReceiverSignature
          : undefined,
      issueCount:
        payload.issueCount == null ? undefined : Number(payload.issueCount),
      updatedAt: serverTimestamp(),
    });

    await updateDoc(doc(db, "loads", id), clean);
  },
};