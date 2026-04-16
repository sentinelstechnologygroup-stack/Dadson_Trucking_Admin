// src/repositories/fleetops/driversRepository.js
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
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  deriveDriverName,
  normalizeDateInput,
  sortDriversByName,
  splitName,
} from "@/utils/complianceEvaluator";

const driversRef = collection(db, "drivers");

function normalizeDriver(docSnap) {
  const raw = typeof docSnap.data === "function" ? docSnap.data() : docSnap;
  const id = typeof docSnap.data === "function" ? docSnap.id : docSnap.id;

  const split = splitName(raw.name || "");
  const firstName = String(raw.firstName || split.firstName || "").trim();
  const lastName = String(raw.lastName || split.lastName || "").trim();
  const name = deriveDriverName(firstName, lastName, raw.name);

  return {
    id,
    companyId: raw.companyId || "dadson-dev",
    firstName,
    lastName,
    name,
    address: raw.address || "",
    phone: raw.phone || "",
    email: raw.email || "",
    homeBase: raw.homeBase || "",
    licenseNumber: raw.licenseNumber || "",
    licenseState: raw.licenseState || "",
    truckNumber: raw.truckNumber || "",
    trailerNumber: raw.trailerNumber || "",
    status: raw.status || "available",
    role: raw.role || "driver",
    employmentStatus: raw.employmentStatus || "active",
    hireDate: normalizeDateInput(raw.hireDate),
    emergencyContactName: raw.emergencyContactName || "",
    emergencyContactPhone: raw.emergencyContactPhone || "",
    notes: raw.notes || "",
    currentLoadNumber: raw.currentLoadNumber || "",
    createdAt: normalizeDateInput(raw.createdAt),
    updatedAt: normalizeDateInput(raw.updatedAt),
  };
}

async function readCollection(q, mapper) {
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapper(d));
}

export async function listDrivers() {
  const rows = await readCollection(
    query(driversRef, orderBy("updatedAt", "desc")),
    normalizeDriver,
  );
  return sortDriversByName(rows);
}

export function subscribeDrivers(callback) {
  const q = query(driversRef, orderBy("updatedAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const rows = snapshot.docs.map(normalizeDriver);
    callback(sortDriversByName(rows));
  });
}

export async function createDriver(payload) {
  const firstName = String(payload.firstName || "").trim();
  const lastName = String(payload.lastName || "").trim();
  const name = deriveDriverName(firstName, lastName);

  const ref = await addDoc(driversRef, {
    companyId: payload.companyId || "dadson-dev",
    firstName,
    lastName,
    name,
    address: payload.address || "",
    phone: payload.phone || "",
    email: payload.email || "",
    homeBase: payload.homeBase || "",
    licenseNumber: payload.licenseNumber || "",
    licenseState: payload.licenseState || "",
    truckNumber: payload.truckNumber || "",
    trailerNumber: payload.trailerNumber || "",
    status: payload.status || "available",
    role: "driver",
    employmentStatus: payload.employmentStatus || "active",
    hireDate: payload.hireDate || null,
    emergencyContactName: payload.emergencyContactName || "",
    emergencyContactPhone: payload.emergencyContactPhone || "",
    notes: payload.notes || "",
    currentLoadNumber: payload.currentLoadNumber || "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return ref;
}

export async function updateDriver(driverId, payload) {
  const firstName = String(payload.firstName || "").trim();
  const lastName = String(payload.lastName || "").trim();
  const nextName =
    firstName || lastName
      ? deriveDriverName(firstName, lastName)
      : payload.name;

  await updateDoc(doc(db, "drivers", driverId), {
    ...payload,
    firstName:
      firstName || payload.firstName === "" ? firstName : undefined,
    lastName:
      lastName || payload.lastName === "" ? lastName : undefined,
    name: nextName,
    updatedAt: serverTimestamp(),
  });
}

export async function updateDriverStatus(driverId, status) {
  await updateDoc(doc(db, "drivers", driverId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export const driversRepository = {
  listDrivers,
  subscribeDrivers,
  createDriver,
  updateDriver,
  updateDriverStatus,
};