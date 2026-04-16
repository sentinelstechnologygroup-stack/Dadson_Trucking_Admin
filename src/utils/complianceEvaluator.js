// src/utils/complianceEvaluator.js
export const DEFAULT_WARNING_DAYS = [60, 30, 14, 7, 1];

export const DRIVER_COMPLIANCE_DEFINITIONS = [
  {
    type: "cdl_license",
    label: "CDL License",
    required: true,
    recurring: false,
    usesExpiration: true,
  },
  {
    type: "medical_cert",
    label: "Medical Certificate",
    required: true,
    recurring: false,
    usesExpiration: true,
  },
  {
    type: "drug_test",
    label: "Drug Test Records",
    required: true,
    recurring: false,
    usesExpiration: true,
  },
  {
    type: "background_check",
    label: "Background Check",
    required: true,
    recurring: false,
    usesExpiration: false,
  },
  {
    type: "mvr",
    label: "Motor Vehicle Record",
    required: true,
    recurring: false,
    usesExpiration: true,
  },
  {
    type: "annual_safety_training",
    label: "Annual Safety Training",
    required: true,
    recurring: true,
    recurrenceDays: 365,
    usesExpiration: false,
  },
  {
    type: "client_specific_training",
    label: "Client Specific Safety Training",
    required: false,
    recurring: true,
    recurrenceDays: 365,
    usesExpiration: false,
  },
];

export function normalizeDateInput(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value?.toDate === "function") return value.toDate().toISOString();
  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }
  return null;
}

export function formatShortDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString();
}

export function deriveDriverName(firstName = "", lastName = "", fallbackName = "") {
  const full = `${String(firstName || "").trim()} ${String(lastName || "").trim()}`.trim();
  return full || String(fallbackName || "").trim();
}

export function splitName(name = "") {
  const raw = String(name || "").trim();
  if (!raw) return { firstName: "", lastName: "" };
  const parts = raw.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return {
    firstName: parts.slice(0, -1).join(" "),
    lastName: parts.slice(-1).join(""),
  };
}

export function sortDriversByName(drivers = []) {
  return [...drivers].sort((a, b) => {
    const aLast = String(a.lastName || "").toLowerCase();
    const bLast = String(b.lastName || "").toLowerCase();
    if (aLast < bLast) return -1;
    if (aLast > bLast) return 1;

    const aFirst = String(a.firstName || a.name || "").toLowerCase();
    const bFirst = String(b.firstName || b.name || "").toLowerCase();
    if (aFirst < bFirst) return -1;
    if (aFirst > bFirst) return 1;
    return 0;
  });
}

export function evaluateComplianceRecord(record, options = {}) {
  const warningDays = options.warningDays || DEFAULT_WARNING_DAYS;
  const now = options.today ? new Date(options.today) : new Date();

  if (!record) {
    return {
      status: "missing",
      missing: true,
      expired: false,
      expiringSoon: false,
      expiringInDays: null,
      dueDate: null,
    };
  }

  if (record.reviewerStatus === "rejected") {
    return {
      status: "missing",
      missing: true,
      expired: false,
      expiringSoon: false,
      expiringInDays: null,
      dueDate: null,
    };
  }

  let dueDate = null;

  if (record.expirationDate) {
    dueDate = new Date(record.expirationDate);
  } else if (record.recurring && record.completedAt && record.recurrenceDays) {
    dueDate = new Date(record.completedAt);
    dueDate.setDate(dueDate.getDate() + Number(record.recurrenceDays));
  } else if (record.dueDate) {
    dueDate = new Date(record.dueDate);
  }

  if (!dueDate || Number.isNaN(dueDate.getTime())) {
    if (!record.fileName && !record.fileUrl && !record.completedAt && !record.issueDate) {
      return {
        status: "missing",
        missing: true,
        expired: false,
        expiringSoon: false,
        expiringInDays: null,
        dueDate: null,
      };
    }

    return {
      status: record.reviewerStatus === "unreviewed" ? "pending_review" : "current",
      missing: false,
      expired: false,
      expiringSoon: false,
      expiringInDays: null,
      dueDate: null,
    };
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / msPerDay);
  const maxWarning = Math.max(...warningDays);

  if (diffDays < 0) {
    return {
      status: "expired",
      missing: false,
      expired: true,
      expiringSoon: false,
      expiringInDays: diffDays,
      dueDate: dueDate.toISOString(),
    };
  }

  if (diffDays <= maxWarning) {
    return {
      status: "expiring_soon",
      missing: false,
      expired: false,
      expiringSoon: true,
      expiringInDays: diffDays,
      dueDate: dueDate.toISOString(),
    };
  }

  return {
    status: record.reviewerStatus === "unreviewed" ? "pending_review" : "current",
    missing: false,
    expired: false,
    expiringSoon: false,
    expiringInDays: diffDays,
    dueDate: dueDate.toISOString(),
  };
}

export function buildDriverComplianceSummary(records = [], options = {}) {
  const requiredTypes =
    options.requiredTypes ||
    DRIVER_COMPLIANCE_DEFINITIONS.filter((d) => d.required).map((d) => d.type);

  const byType = new Map(records.map((record) => [record.type, record]));
  const evaluated = requiredTypes.map((type) =>
    evaluateComplianceRecord(byType.get(type), options),
  );

  const missingCount = evaluated.filter((item) => item.status === "missing").length;
  const expiredCount = evaluated.filter((item) => item.status === "expired").length;
  const expiringSoonCount = evaluated.filter((item) => item.status === "expiring_soon").length;
  const pendingReviewCount = evaluated.filter((item) => item.status === "pending_review").length;
  const currentCount = evaluated.filter((item) => item.status === "current").length;

  let overallStatus = "current";
  if (expiredCount > 0) overallStatus = "expired";
  else if (missingCount > 0) overallStatus = "missing";
  else if (expiringSoonCount > 0) overallStatus = "expiring_soon";
  else if (pendingReviewCount > 0) overallStatus = "pending_review";

  return {
    overallStatus,
    missingCount,
    expiredCount,
    expiringSoonCount,
    pendingReviewCount,
    currentCount,
    totalRequired: requiredTypes.length,
    completedRequired: currentCount + pendingReviewCount + expiringSoonCount,
    isDispatchBlocked: expiredCount > 0 || missingCount > 0,
  };
}