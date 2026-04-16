// src/repositories/fleetops/loadsRepository.js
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

const loadsRef = collection(db, "loads");

function toIso(value) {
  if (!value) return null;
  if (typeof value?.toDate === "function") return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  return typeof value === "string" ? value : null;
}

function normalizeLoad(docSnap) {
  const raw = typeof docSnap.data === "function" ? docSnap.data() : docSnap;
  const id = typeof docSnap.data === "function" ? docSnap.id : docSnap.id;

  return {
    id,
    companyId: raw.companyId || "dadson-dev",
    loadNumber: raw.loadNumber || "",
    customerId: raw.customerId || "",
    customerName: raw.customerName || "",
    customerRef: raw.customerRef || "",
    driverId: raw.driverId || "",
    driverName: raw.driverName || "",
    status: raw.status || "assigned",
    originCity: raw.originCity || "",
    originState: raw.originState || "",
    destinationCity: raw.destinationCity || "",
    destinationState: raw.destinationState || "",
    pickupDate: toIso(raw.pickupDate),
    deliveryDate: toIso(raw.deliveryDate),
    rate:
      typeof raw.rate === "number"
        ? raw.rate
        : raw.rate === "" || raw.rate == null
          ? null
          : Number(raw.rate),
    miles:
      typeof raw.miles === "number"
        ? raw.miles
        : raw.miles === "" || raw.miles == null
          ? null
          : Number(raw.miles),
    commodity: raw.commodity || "",
    weight: raw.weight || "",
    notes: raw.notes || "",
    hasBol: Boolean(raw.hasBol),
    hasPod: Boolean(raw.hasPod),
    hasDriverSignature: Boolean(raw.hasDriverSignature),
    hasReceiverSignature: Boolean(raw.hasReceiverSignature),
    issueCount: Number(raw.issueCount ?? 0),
    createdAt: toIso(raw.createdAt),
    updatedAt: toIso(raw.updatedAt),
  };
}

async function readCollection(q, mapper) {
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapper(d));
}

export async function listLoads() {
  return readCollection(
    query(loadsRef, orderBy("createdAt", "desc")),
    normalizeLoad,
  );
}

export function subscribeLoads(callback) {
  const q = query(loadsRef, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(normalizeLoad));
  });
}

export function subscribeLoadsByCustomer(customerId, callback) {
  const q = query(
    loadsRef,
    where("customerId", "==", customerId),
    orderBy("createdAt", "desc"),
  );

  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(normalizeLoad));
  });
}

export function subscribeLoadsByDriver(driverId, callback) {
  const q = query(
    loadsRef,
    where("driverId", "==", driverId),
    orderBy("createdAt", "desc"),
  );

  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(normalizeLoad));
  });
}

export async function createLoad(payload) {
  return addDoc(loadsRef, {
    companyId: payload.companyId || "dadson-dev",
    loadNumber: payload.loadNumber || "",
    customerId: payload.customerId || "",
    customerName: payload.customerName || "",
    customerRef: payload.customerRef || "",
    driverId: payload.driverId || "",
    driverName: payload.driverName || "",
    status: payload.status || "assigned",
    originCity: payload.originCity || "",
    originState: payload.originState || "",
    destinationCity: payload.destinationCity || "",
    destinationState: payload.destinationState || "",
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
    commodity: payload.commodity || "",
    weight: payload.weight || "",
    notes: payload.notes || "",
    hasBol: Boolean(payload.hasBol),
    hasPod: Boolean(payload.hasPod),
    hasDriverSignature: Boolean(payload.hasDriverSignature),
    hasReceiverSignature: Boolean(payload.hasReceiverSignature),
    issueCount: Number(payload.issueCount ?? 0),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateLoad(loadId, payload) {
  await updateDoc(doc(db, "loads", loadId), {
    ...payload,
    rate:
      payload.rate === "" || payload.rate == null
        ? null
        : Number(payload.rate),
    miles:
      payload.miles === "" || payload.miles == null
        ? null
        : Number(payload.miles),
    updatedAt: serverTimestamp(),
  });
}

export const loadsRepository = {
  listLoads,
  subscribeLoads,
  subscribeLoadsByCustomer,
  subscribeLoadsByDriver,
  createLoad,
  updateLoad,
};