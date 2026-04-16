// src/repositories/fleetops/driverComplianceRepository.js
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  DRIVER_COMPLIANCE_DEFINITIONS,
  deriveDriverName,
  normalizeDateInput,
} from "@/utils/complianceEvaluator";

const complianceCollection = collection(db, "driverCompliance");

function normalizeComplianceRecord(docSnap) {
  const data = docSnap.data() || {};
  return {
    id: docSnap.id,
    companyId: data.companyId || "",
    driverId: data.driverId || "",
    driverName: data.driverName || "",
    type: data.type || "",
    label: data.label || "",
    status: data.status || "missing",
    scopeType: data.scopeType || "global",
    customerId: data.customerId || "",
    customerName: data.customerName || "",
    issueDate: normalizeDateInput(data.issueDate),
    effectiveDate: normalizeDateInput(data.effectiveDate),
    expirationDate: normalizeDateInput(data.expirationDate),
    completedAt: normalizeDateInput(data.completedAt),
    dueDate: normalizeDateInput(data.dueDate),
    recurring: Boolean(data.recurring),
    recurrenceDays: Number(data.recurrenceDays ?? 0),
    documentId: data.documentId || "",
    fileName: data.fileName || "",
    fileUrl: data.fileUrl || "",
    reviewerStatus: data.reviewerStatus || "unreviewed",
    reviewerNotes: data.reviewerNotes || "",
    notes: data.notes || "",
    createdAt: normalizeDateInput(data.createdAt),
    updatedAt: normalizeDateInput(data.updatedAt),
  };
}

function makeDefaultRecord(driver, definition) {
  const companyId = driver.companyId || "dadson-dev";
  const driverName = deriveDriverName(driver.firstName, driver.lastName, driver.name);

  return {
    companyId,
    driverId: driver.id,
    driverName,
    type: definition.type,
    label: definition.label,
    status: "missing",
    scopeType: "global",
    customerId: "",
    customerName: "",
    issueDate: null,
    effectiveDate: null,
    expirationDate: null,
    completedAt: null,
    dueDate: null,
    recurring: Boolean(definition.recurring),
    recurrenceDays: Number(definition.recurrenceDays ?? 0),
    documentId: "",
    fileName: "",
    fileUrl: "",
    reviewerStatus: "unreviewed",
    reviewerNotes: "",
    notes: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export const driverComplianceRepository = {
  subscribeDriverCompliance(driverId, callback) {
    const q = query(
      complianceCollection,
      where("driverId", "==", driverId),
      orderBy("label", "asc"),
    );

    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(normalizeComplianceRecord));
    });
  },

  subscribeCompanyCompliance(companyId, callback) {
    const q = query(
      complianceCollection,
      where("companyId", "==", companyId),
      orderBy("updatedAt", "desc"),
    );

    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(normalizeComplianceRecord));
    });
  },

  async ensureDefaultComplianceRecords(driver) {
    if (!driver?.id) return;

    const driverName = deriveDriverName(driver.firstName, driver.lastName, driver.name);
    const companyId = driver.companyId || "dadson-dev";

    for (const definition of DRIVER_COMPLIANCE_DEFINITIONS) {
      if (definition.type === "client_specific_training") continue;

      const recordId = `${driver.id}_${definition.type}_global`;
      await setDoc(
        doc(db, "driverCompliance", recordId),
        {
          ...makeDefaultRecord(
            { ...driver, companyId, name: driverName },
            definition,
          ),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    }
  },

  async createClientSpecificTraining({
    driver,
    customerId,
    customerName,
    label,
    recurrenceDays = 365,
  }) {
    const driverName = deriveDriverName(driver.firstName, driver.lastName, driver.name);

    return addDoc(complianceCollection, {
      companyId: driver.companyId || "dadson-dev",
      driverId: driver.id,
      driverName,
      type: "client_specific_training",
      label: label || `Client Training — ${customerName || "Customer"}`,
      status: "missing",
      scopeType: "customer",
      customerId: customerId || "",
      customerName: customerName || "",
      issueDate: null,
      effectiveDate: null,
      expirationDate: null,
      completedAt: null,
      dueDate: null,
      recurring: true,
      recurrenceDays: Number(recurrenceDays),
      documentId: "",
      fileName: "",
      fileUrl: "",
      reviewerStatus: "unreviewed",
      reviewerNotes: "",
      notes: "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  },

  async updateComplianceRecord(recordId, payload) {
    await updateDoc(doc(db, "driverCompliance", recordId), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  },
};