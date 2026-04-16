// src/adapters/fleetops/fieldMappers.js
import { Timestamp, serverTimestamp } from "firebase/firestore";

function toIso(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value?.toDate === "function") return value.toDate().toISOString();
  if (typeof value === "string") return value;
  return null;
}

function stripUndefined(obj) {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined),
  );
}

function maybeNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function normalizeDriver(raw = {}) {
  return {
    id: raw.id || raw.driverId || "",
    name: raw.name || "",
    email: raw.email || "",
    phone: raw.phone || "",
    status: raw.status || "available",
    role: raw.role || "driver",
    notes: raw.notes || "",
    truckNumber: raw.truckNumber ?? raw.truck_number ?? "",
    trailerNumber: raw.trailerNumber ?? raw.trailer_number ?? "",
    licenseNumber: raw.licenseNumber ?? raw.license_number ?? "",
    licenseState: raw.licenseState ?? raw.license_state ?? "",
    licenseExpiry: toIso(raw.licenseExpiry ?? raw.license_expiry),
    homeBase: raw.homeBase ?? raw.home_base ?? "",
    currentLoadNumber: raw.currentLoadNumber ?? raw.current_load_number ?? "",
    hireDate: toIso(raw.hireDate ?? raw.hire_date),
    employmentStatus: raw.employmentStatus ?? raw.employment_status ?? "active",
    emergencyContactName:
      raw.emergencyContactName ?? raw.emergency_contact_name ?? "",
    emergencyContactPhone:
      raw.emergencyContactPhone ?? raw.emergency_contact_phone ?? "",
    address: raw.address || "",
    createdAt: toIso(raw.createdAt ?? raw.created_date),
    updatedAt: toIso(raw.updatedAt ?? raw.updated_date),
  };
}

export function toDriverCreate(input = {}) {
  return stripUndefined({
    name: input.name?.trim() || "",
    phone: input.phone?.trim() || "",
    email: input.email?.trim() || "",
    status: input.status || "available",
    role: input.role || "driver",
    notes: input.notes?.trim() || "",
    truckNumber:
      input.truckNumber?.trim() || input.truck_number?.trim() || "",
    trailerNumber:
      input.trailerNumber?.trim() || input.trailer_number?.trim() || "",
    licenseNumber:
      input.licenseNumber?.trim() || input.license_number?.trim() || "",
    licenseState:
      input.licenseState?.trim() || input.license_state?.trim() || "",
    licenseExpiry: input.licenseExpiry || input.license_expiry || null,
    homeBase: input.homeBase?.trim() || input.home_base?.trim() || "",
    hireDate: input.hireDate || input.hire_date || null,
    employmentStatus:
      input.employmentStatus || input.employment_status || "active",
    emergencyContactName:
      input.emergencyContactName?.trim() ||
      input.emergency_contact_name?.trim() ||
      "",
    emergencyContactPhone:
      input.emergencyContactPhone?.trim() ||
      input.emergency_contact_phone?.trim() ||
      "",
    address: input.address?.trim() || "",
    currentLoadNumber: input.currentLoadNumber || input.current_load_number || "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export function toDriverUpdate(input = {}) {
  const payload = toDriverCreate(input);
  delete payload.createdAt;
  payload.updatedAt = serverTimestamp();
  return payload;
}

export function normalizeLoad(raw = {}) {
  return {
    id: raw.id || raw.loadId || "",
    loadNumber: String(raw.loadNumber ?? raw.load_number ?? ""),
    customerId: raw.customerId ?? raw.customer_id ?? "",
    customerName: raw.customerName ?? raw.customer_name ?? "",
    customerRef: raw.customerRef ?? raw.customer_ref ?? "",
    driverId: raw.driverId ?? raw.driver_id ?? "",
    driverName: raw.driverName ?? raw.driver_name ?? "",
    status: raw.status || "draft",
    originCity: raw.originCity ?? raw.origin_city ?? "",
    originState: raw.originState ?? raw.origin_state ?? "",
    destinationCity: raw.destinationCity ?? raw.destination_city ?? "",
    destinationState: raw.destinationState ?? raw.destination_state ?? "",
    pickupDate: toIso(raw.pickupDate ?? raw.pickup_date),
    deliveryDate: toIso(raw.deliveryDate ?? raw.delivery_date),
    miles: maybeNumber(raw.miles),
    rate: maybeNumber(raw.rate),
    hasBol: Boolean(raw.hasBol ?? raw.has_bol),
    hasPod: Boolean(raw.hasPod ?? raw.has_pod),
    hasDriverSignature: Boolean(
      raw.hasDriverSignature ?? raw.has_driver_signature,
    ),
    hasReceiverSignature: Boolean(
      raw.hasReceiverSignature ?? raw.has_receiver_signature,
    ),
    issueCount: Number(raw.issueCount ?? raw.issue_count ?? 0),
    createdAt: toIso(raw.createdAt ?? raw.created_date),
    updatedAt: toIso(raw.updatedAt ?? raw.updated_date),
  };
}

export function toLoadUpdate(input = {}) {
  return stripUndefined({
    customerId: input.customerId ?? input.customer_id,
    customerName: input.customerName ?? input.customer_name,
    customerRef: input.customerRef ?? input.customer_ref,
    driverId: input.driverId ?? input.driver_id,
    driverName: input.driverName ?? input.driver_name,
    status: input.status,
    originCity: input.originCity ?? input.origin_city,
    originState: input.originState ?? input.origin_state,
    destinationCity: input.destinationCity ?? input.destination_city,
    destinationState: input.destinationState ?? input.destination_state,
    pickupDate: input.pickupDate ?? input.pickup_date,
    deliveryDate: input.deliveryDate ?? input.delivery_date,
    miles: maybeNumber(input.miles),
    rate: maybeNumber(input.rate),
    hasBol: input.hasBol ?? input.has_bol,
    hasPod: input.hasPod ?? input.has_pod,
    hasDriverSignature:
      input.hasDriverSignature ?? input.has_driver_signature,
    hasReceiverSignature:
      input.hasReceiverSignature ?? input.has_receiver_signature,
    issueCount: input.issueCount ?? input.issue_count,
    updatedAt: serverTimestamp(),
  });
}

export function normalizeIssue(raw = {}) {
  return {
    id: raw.id || "",
    issueNumber: raw.issueNumber ?? raw.issue_number ?? "",
    loadId: raw.loadId ?? raw.load_id ?? "",
    loadNumber: raw.loadNumber ?? raw.load_number ?? "",
    driverId: raw.driverId ?? raw.driver_id ?? "",
    driverName: raw.driverName ?? raw.driver_name ?? "",
    category: raw.category || "other",
    priority: raw.priority || "medium",
    status: raw.status || "open",
    title: raw.title || raw.summary || "",
    description: raw.description || "",
    resolutionNotes: raw.resolutionNotes ?? raw.resolution_notes ?? "",
    createdAt: toIso(raw.createdAt ?? raw.created_date),
    updatedAt: toIso(raw.updatedAt ?? raw.updated_date),
  };
}

export function toIssueCreate(input = {}) {
  return stripUndefined({
    issueNumber: input.issueNumber || "",
    loadId: input.loadId ?? input.load_id,
    loadNumber: input.loadNumber ?? input.load_number,
    driverId: input.driverId ?? input.driver_id,
    driverName: input.driverName ?? input.driver_name,
    category: input.category || "other",
    priority: input.priority || "medium",
    status: input.status || "open",
    title: input.title || "",
    description: input.description || "",
    resolutionNotes: input.resolutionNotes ?? input.resolution_notes ?? "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export function toIssueUpdate(input = {}) {
  const payload = toIssueCreate(input);
  delete payload.createdAt;
  payload.updatedAt = serverTimestamp();
  return payload;
}

export function normalizeDocument(raw = {}) {
  return {
    id: raw.id || "",
    loadId: raw.loadId ?? raw.load_id ?? "",
    loadNumber: raw.loadNumber ?? raw.load_number ?? "",
    driverId: raw.driverId ?? raw.driver_id ?? "",
    driverName: raw.driverName ?? raw.driver_name ?? "",
    type: raw.type || "other",
    status: raw.status || "pending",
    fileName: raw.fileName ?? raw.file_name ?? "",
    fileUrl: raw.fileUrl ?? raw.file_url ?? "",
    reviewerNotes: raw.reviewerNotes ?? raw.reviewer_notes ?? "",
    createdAt: toIso(raw.createdAt ?? raw.created_date),
    updatedAt: toIso(raw.updatedAt ?? raw.updated_date),
  };
}

export function toDocumentUpdate(input = {}) {
  return stripUndefined({
    status: input.status,
    reviewerNotes: input.reviewerNotes ?? input.reviewer_notes,
    updatedAt: serverTimestamp(),
  });
}

export function normalizeSettlement(raw = {}) {
  return {
    id: raw.id || "",
    loadId: raw.loadId ?? raw.load_id ?? "",
    loadNumber: raw.loadNumber ?? raw.load_number ?? "",
    driverId: raw.driverId ?? raw.driver_id ?? "",
    driverName: raw.driverName ?? raw.driver_name ?? "",
    status: raw.status || "pending",
    grossAmount: maybeNumber(raw.grossAmount ?? raw.gross_amount),
    deductions: maybeNumber(raw.deductions),
    netAmount: maybeNumber(raw.netAmount ?? raw.net_amount),
    lineItems: raw.lineItems ?? raw.line_items ?? [],
    createdAt: toIso(raw.createdAt ?? raw.created_date),
    updatedAt: toIso(raw.updatedAt ?? raw.updated_date),
  };
}

export function toSettlementCreate(input = {}) {
  return stripUndefined({
    loadId: input.loadId ?? input.load_id,
    loadNumber: input.loadNumber ?? input.load_number,
    driverId: input.driverId ?? input.driver_id,
    driverName: input.driverName ?? input.driver_name,
    status: input.status || "pending",
    grossAmount: maybeNumber(input.grossAmount ?? input.gross_amount),
    deductions: maybeNumber(input.deductions),
    netAmount: maybeNumber(input.netAmount ?? input.net_amount),
    lineItems: input.lineItems ?? input.line_items ?? [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export function toSettlementUpdate(input = {}) {
  const payload = toSettlementCreate(input);
  delete payload.createdAt;
  payload.updatedAt = serverTimestamp();
  return payload;
}

export function normalizeNotification(raw = {}) {
  return {
    id: raw.id || "",
    title: raw.title || "",
    body: raw.body || raw.message || "",
    severity: raw.severity || "info",
    isRead: Boolean(raw.isRead ?? raw.is_read),
    createdAt: toIso(raw.createdAt ?? raw.created_date),
  };
}

export function normalizeComplianceDoc(raw = {}) {
  return {
    id: raw.id || "",
    driverId: raw.driverId ?? raw.driver_id ?? "",
    documentType: raw.documentType ?? raw.document_type ?? "",
    fileName: raw.fileName ?? raw.file_name ?? "",
    fileUrl: raw.fileUrl ?? raw.file_url ?? "",
    status: raw.status || "pending_review",
    expirationDate: toIso(raw.expirationDate ?? raw.expiration_date),
    createdAt: toIso(raw.createdAt ?? raw.created_date),
    updatedAt: toIso(raw.updatedAt ?? raw.updated_date),
  };
}

export function buildEnrichedDriver(driver, loads = [], issues = [], settlements = []) {
  const driverLoads = loads.filter((load) => load.driverId === driver.id);
  const driverIssues = issues.filter(
    (issue) =>
      issue.driverId === driver.id &&
      ["open", "in_progress"].includes(issue.status),
  );
  const completedLoads = driverLoads.filter((load) =>
    ["delivered", "pod_complete", "closed"].includes(load.status),
  );
  const activeLoad =
    driverLoads.find((load) =>
      ["assigned", "at_pickup", "in_transit", "at_delivery"].includes(load.status),
    ) || null;
  const recentLoad =
    [...driverLoads].sort(
      (a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0),
    )[0] || null;
  const pendingSettlement =
    settlements.find(
      (settlement) =>
        settlement.driverId === driver.id && settlement.status === "pending",
    ) || null;
  const missingDocs = driverLoads.some(
    (load) =>
      ["in_transit", "at_delivery", "delivered", "awaiting_docs"].includes(load.status) &&
      (!load.hasBol || !load.hasPod),
  );

  return {
    ...driver,
    _openIssues: driverIssues.length,
    _completedLoads: completedLoads.length,
    _activeLoad: activeLoad,
    _recentLoad: recentLoad,
    _pendingSettlement: pendingSettlement,
    _missingDocs: missingDocs,
    _needsAttention: driverIssues.length > 0 || missingDocs,
  };
}

export function buildSettlementReadiness(load, issues = [], settlement = null) {
  const openIssues = issues.filter((issue) =>
    ["open", "in_progress"].includes(issue.status),
  );
  const delivered = ["delivered", "pod_complete", "closed"].includes(load.status);
  const allDocsReady =
    load.hasBol &&
    load.hasPod &&
    load.hasDriverSignature &&
    load.hasReceiverSignature;
  const ready = delivered && allDocsReady && openIssues.length === 0;

  const blockReasons = [];
  if (!delivered) blockReasons.push("Load not yet delivered");
  if (!load.hasBol) blockReasons.push("Missing BOL");
  if (!load.hasPod) blockReasons.push("Missing POD");
  if (!load.hasDriverSignature) blockReasons.push("Missing driver signature");
  if (!load.hasReceiverSignature) blockReasons.push("Missing receiver signature");
  if (openIssues.length > 0) blockReasons.push(`${openIssues.length} open issue(s)`);

  return {
    ...load,
    _settlement: settlement || null,
    _ready: ready,
    _blockReasons: blockReasons,
  };
}