// src/repositories/fleetops/issuesRepository.js
import {
  collection,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  addDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

const issuesRef = collection(db, "issues");

function toIso(value) {
  if (!value) return null;
  if (typeof value?.toDate === "function") return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  return typeof value === "string" ? value : null;
}

function normalizeIssue(docSnap) {
  const raw = typeof docSnap.data === "function" ? docSnap.data() : docSnap;
  const id = typeof docSnap.data === "function" ? docSnap.id : docSnap.id;

  return {
    id,
    companyId: raw.companyId || "dadson-dev",
    issueNumber: raw.issueNumber || "",
    loadId: raw.loadId || "",
    loadNumber: raw.loadNumber || "",
    driverId: raw.driverId || "",
    driverName: raw.driverName || "",
    customerId: raw.customerId || "",
    customerName: raw.customerName || "",
    category: raw.category || "other",
    priority: raw.priority || "medium",
    status: raw.status || "open",
    title: raw.title || raw.summary || "",
    description: raw.description || "",
    resolutionNotes: raw.resolutionNotes || "",
    createdAt: toIso(raw.createdAt),
    updatedAt: toIso(raw.updatedAt),
  };
}

async function readCollection(q, mapper) {
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapper(d));
}

export async function listIssues() {
  return readCollection(
    query(issuesRef, orderBy("updatedAt", "desc")),
    normalizeIssue,
  );
}

export function subscribeIssues(callback) {
  const q = query(issuesRef, orderBy("updatedAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(normalizeIssue));
  });
}

export function subscribeIssuesByDriver(driverId, callback) {
  const q = query(
    issuesRef,
    where("driverId", "==", driverId),
    orderBy("updatedAt", "desc"),
  );

  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(normalizeIssue));
  });
}

export function subscribeIssuesByLoad(loadId, callback) {
  const q = query(
    issuesRef,
    where("loadId", "==", loadId),
    orderBy("updatedAt", "desc"),
  );

  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(normalizeIssue));
  });
}

export async function createIssue(payload) {
  return addDoc(issuesRef, {
    companyId: payload.companyId || "dadson-dev",
    issueNumber: payload.issueNumber || "",
    loadId: payload.loadId || "",
    loadNumber: payload.loadNumber || "",
    driverId: payload.driverId || "",
    driverName: payload.driverName || "",
    customerId: payload.customerId || "",
    customerName: payload.customerName || "",
    category: payload.category || "other",
    priority: payload.priority || "medium",
    status: payload.status || "open",
    title: payload.title || "",
    description: payload.description || "",
    resolutionNotes: payload.resolutionNotes || "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateIssue(issueId, payload) {
  await updateDoc(doc(db, "issues", issueId), {
    ...payload,
    updatedAt: serverTimestamp(),
  });
}

export const issuesRepository = {
  listIssues,
  subscribeIssues,
  subscribeIssuesByDriver,
  subscribeIssuesByLoad,
  createIssue,
  updateIssue,
};