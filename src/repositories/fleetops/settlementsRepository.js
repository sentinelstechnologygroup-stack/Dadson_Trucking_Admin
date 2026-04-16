// src/repositories/fleetops/settlementsRepository.js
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

const settlementsRef = collection(db, "settlements");
const issuesRef = collection(db, "issues");

function toIso(value) {
  if (!value) return null;
  if (typeof value?.toDate === "function") return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  return typeof value === "string" ? value : null;
}

function normalizeSettlement(docSnap) {
  const raw = typeof docSnap.data === "function" ? docSnap.data() : docSnap;
  const id = typeof docSnap.data === "function" ? docSnap.id : docSnap.id;

  return {
    id,
    companyId: raw.companyId || "dadson-dev",
    loadId: raw.loadId || "",
    loadNumber: raw.loadNumber || "",
    driverId: raw.driverId || "",
    driverName: raw.driverName || "",
    customerId: raw.customerId || "",
    customerName: raw.customerName || "",
    status: raw.status || "pending",
    grossAmount:
      typeof raw.grossAmount === "number"
        ? raw.grossAmount
        : raw.grossAmount === "" || raw.grossAmount == null
          ? null
          : Number(raw.grossAmount),
    deductions:
      typeof raw.deductions === "number"
        ? raw.deductions
        : raw.deductions === "" || raw.deductions == null
          ? null
          : Number(raw.deductions),
    netAmount:
      typeof raw.netAmount === "number"
        ? raw.netAmount
        : raw.netAmount === "" || raw.netAmount == null
          ? null
          : Number(raw.netAmount),
    lineItems: Array.isArray(raw.lineItems) ? raw.lineItems : [],
    reviewerNotes: raw.reviewerNotes || "",
    createdAt: toIso(raw.createdAt),
    updatedAt: toIso(raw.updatedAt),
  };
}

async function readCollection(q, mapper) {
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapper(d));
}

export async function listSettlements() {
  return readCollection(
    query(settlementsRef, orderBy("updatedAt", "desc")),
    normalizeSettlement,
  );
}

export function subscribeSettlements(callback) {
  const q = query(settlementsRef, orderBy("updatedAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(normalizeSettlement));
  });
}

export function subscribeSettlementsByCustomer(customerId, callback) {
  const q = query(
    settlementsRef,
    where("customerId", "==", customerId),
    orderBy("updatedAt", "desc"),
  );

  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(normalizeSettlement));
  });
}

export function subscribeSettlementsByDriver(driverId, callback) {
  const q = query(
    settlementsRef,
    where("driverId", "==", driverId),
    orderBy("updatedAt", "desc"),
  );

  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(normalizeSettlement));
  });
}

export async function createSettlement(payload) {
  return addDoc(settlementsRef, {
    companyId: payload.companyId || "dadson-dev",
    loadId: payload.loadId || "",
    loadNumber: payload.loadNumber || "",
    driverId: payload.driverId || "",
    driverName: payload.driverName || "",
    customerId: payload.customerId || "",
    customerName: payload.customerName || "",
    status: payload.status || "pending",
    grossAmount:
      payload.grossAmount === "" || payload.grossAmount == null
        ? null
        : Number(payload.grossAmount),
    deductions:
      payload.deductions === "" || payload.deductions == null
        ? null
        : Number(payload.deductions),
    netAmount:
      payload.netAmount === "" || payload.netAmount == null
        ? null
        : Number(payload.netAmount),
    lineItems: Array.isArray(payload.lineItems) ? payload.lineItems : [],
    reviewerNotes: payload.reviewerNotes || "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateSettlement(settlementId, payload) {
  await updateDoc(doc(db, "settlements", settlementId), {
    ...payload,
    grossAmount:
      payload.grossAmount === "" || payload.grossAmount == null
        ? null
        : Number(payload.grossAmount),
    deductions:
      payload.deductions === "" || payload.deductions == null
        ? null
        : Number(payload.deductions),
    netAmount:
      payload.netAmount === "" || payload.netAmount == null
        ? null
        : Number(payload.netAmount),
    updatedAt: serverTimestamp(),
  });
}

export async function createIssueFromSettlement(settlement, overrides = {}) {
  const settlementLike = settlement || {};

  return addDoc(issuesRef, {
    companyId: overrides.companyId || settlementLike.companyId || "dadson-dev",
    issueNumber: overrides.issueNumber || "",
    loadId: overrides.loadId || settlementLike.loadId || "",
    loadNumber: overrides.loadNumber || settlementLike.loadNumber || "",
    driverId: overrides.driverId || settlementLike.driverId || "",
    driverName: overrides.driverName || settlementLike.driverName || "",
    customerId: overrides.customerId || settlementLike.customerId || "",
    customerName: overrides.customerName || settlementLike.customerName || "",
    category: overrides.category || "settlement",
    priority: overrides.priority || "medium",
    status: overrides.status || "open",
    title:
      overrides.title ||
      `Settlement blocker${settlementLike.loadNumber ? ` — ${settlementLike.loadNumber}` : ""}`,
    description:
      overrides.description ||
      settlementLike.reviewerNotes ||
      "Settlement issue created from settlement workflow.",
    resolutionNotes: overrides.resolutionNotes || "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function getSettlementsViewModel() {
  const settlements = await listSettlements();

  const pending = settlements.filter((item) => item.status === "pending");
  const approved = settlements.filter((item) => item.status === "approved");
  const blocked = settlements.filter((item) =>
    ["blocked", "needs_review", "on_hold"].includes(String(item.status || "").toLowerCase()),
  );

  const totalGross = settlements.reduce(
    (sum, item) => sum + (typeof item.grossAmount === "number" ? item.grossAmount : 0),
    0,
  );

  const totalNet = settlements.reduce(
    (sum, item) => sum + (typeof item.netAmount === "number" ? item.netAmount : 0),
    0,
  );

  return {
    settlements,
    metrics: {
      total: settlements.length,
      pending: pending.length,
      approved: approved.length,
      blocked: blocked.length,
      totalGross,
      totalNet,
    },
  };
}

export const settlementsRepository = {
  listSettlements,
  subscribeSettlements,
  subscribeSettlementsByCustomer,
  subscribeSettlementsByDriver,
  createSettlement,
  updateSettlement,
  createIssueFromSettlement,
  getSettlementsViewModel,
};