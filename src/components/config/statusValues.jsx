/**
 * Status Values Configuration
 * Centralized definitions of all status enums
 */

export const LOAD_STATUS = {
  DRAFT: "draft",
  ASSIGNED: "assigned",
  AT_PICKUP: "at_pickup",
  IN_TRANSIT: "in_transit",
  AT_DELIVERY: "at_delivery",
  DELIVERED: "delivered",
  AWAITING_DOCS: "awaiting_docs",
  NEEDS_REVIEW: "needs_review",
  POD_COMPLETE: "pod_complete",
  CLOSED: "closed",
  EXCEPTION: "exception",
  CANCELLED: "cancelled",
};

export const LOAD_STATUS_LABELS = {
  draft: "Draft",
  assigned: "Assigned",
  at_pickup: "At Pickup",
  in_transit: "In Transit",
  at_delivery: "At Delivery",
  delivered: "Delivered",
  awaiting_docs: "Awaiting Docs",
  needs_review: "Needs Review",
  pod_complete: "POD Complete",
  closed: "Closed",
  exception: "Exception",
  cancelled: "Cancelled",
};

export const DRIVER_STATUS = {
  AVAILABLE: "available",
  ON_LOAD: "on_load",
  OFF_DUTY: "off_duty",
  INACTIVE: "inactive",
};

export const DOCUMENT_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  NEEDS_REVIEW: "needs_review",
};

export const ISSUE_STATUS = {
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  RESOLVED: "resolved",
  CLOSED: "closed",
};

export const ISSUE_PRIORITY = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
};

export const SETTLEMENT_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  PAID: "paid",
};

export const VEHICLE_STATUS = {
  ACTIVE: "active",
  MAINTENANCE: "maintenance",
  RETIRED: "retired",
  INACTIVE: "inactive",
};

export const ACTIVE_LOAD_STATUSES = [
  LOAD_STATUS.ASSIGNED,
  LOAD_STATUS.AT_PICKUP,
  LOAD_STATUS.IN_TRANSIT,
  LOAD_STATUS.AT_DELIVERY,
];

export const COMPLETED_LOAD_STATUSES = [
  LOAD_STATUS.DELIVERED,
  LOAD_STATUS.POD_COMPLETE,
  LOAD_STATUS.CLOSED,
];

export const NEEDS_ACTION_LOAD_STATUSES = [
  LOAD_STATUS.AWAITING_DOCS,
  LOAD_STATUS.NEEDS_REVIEW,
  LOAD_STATUS.EXCEPTION,
];

export function getStatusLabel(status, statusType = "load") {
  const labels = {
    load: LOAD_STATUS_LABELS,
    driver: {
      available: "Available",
      on_load: "On Load",
      off_duty: "Off Duty",
      inactive: "Inactive",
    },
    document: DOCUMENT_STATUS,
  };
  const typeLabels = labels[statusType] || {};
  return typeLabels[status] || status;
}