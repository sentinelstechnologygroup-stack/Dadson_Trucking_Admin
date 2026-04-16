/**
 * Event Query Helper
 * Utilities for filtering and querying operational events
 */

export const EVENT_TYPE_LABELS = {
  load_created: "Load Created",
  load_updated: "Load Updated",
  driver_assigned: "Driver Assigned",
  driver_reassigned: "Driver Reassigned",
  pickup_completed: "Pickup Completed",
  bol_uploaded: "BOL Uploaded",
  pod_uploaded: "POD Uploaded",
  driver_signature_captured: "Driver Signature Captured",
  receiver_signature_captured: "Receiver Signature Captured",
  delivery_completed: "Delivery Completed",
  document_rejected: "Document Rejected",
  document_approved: "Document Approved",
  document_uploaded: "Document Uploaded",
  issue_created: "Issue Created",
  issue_resolved: "Issue Resolved",
  settlement_ready: "Settlement Ready",
  settlement_approved: "Settlement Approved",
  settlement_paid: "Settlement Paid",
  driver_document_uploaded: "Driver Document Uploaded",
  maintenance_record_added: "Maintenance Added",
  driver_status_changed: "Driver Status Changed",
  vehicle_status_changed: "Vehicle Status Changed",
  note_added: "Note Added",
  other: "Other",
};

export const EVENT_CATEGORIES = {
  load: { label: "Load", types: ["load_created", "load_updated", "driver_assigned", "driver_reassigned"] },
  document: { label: "Document", types: ["document_uploaded", "document_approved", "document_rejected", "bol_uploaded", "pod_uploaded"] },
  delivery: { label: "Delivery", types: ["pickup_completed", "driver_signature_captured", "receiver_signature_captured", "delivery_completed"] },
  settlement: { label: "Settlement", types: ["settlement_ready", "settlement_approved", "settlement_paid"] },
  issue: { label: "Issue", types: ["issue_created", "issue_resolved"] },
  maintenance: { label: "Maintenance", types: ["maintenance_record_added"] },
  driver: { label: "Driver", types: ["driver_status_changed", "driver_document_uploaded"] },
};

/**
 * Get color for event type
 */
export function getEventTypeColor(eventType) {
  const colors = {
    load_created: "blue",
    load_updated: "blue",
    driver_assigned: "violet",
    driver_reassigned: "violet",
    pickup_completed: "amber",
    delivery_completed: "emerald",
    document_uploaded: "cyan",
    document_approved: "emerald",
    document_rejected: "red",
    issue_created: "red",
    issue_resolved: "emerald",
    settlement_approved: "emerald",
    settlement_paid: "emerald",
    maintenance_record_added: "orange",
    driver_status_changed: "slate",
  };
  return colors[eventType] || "slate";
}

/**
 * Get icon for event type
 */
export function getEventTypeIcon(eventType) {
  const icons = {
    load_created: "📦",
    load_updated: "✏️",
    driver_assigned: "👤",
    driver_reassigned: "🔄",
    pickup_completed: "📍",
    delivery_completed: "✓",
    document_uploaded: "📄",
    document_approved: "✓",
    document_rejected: "✗",
    issue_created: "⚠️",
    issue_resolved: "✓",
    settlement_approved: "💰",
    settlement_paid: "💳",
    maintenance_record_added: "🔧",
  };
  return icons[eventType] || "•";
}

/**
 * Filter events by criteria
 */
export function filterEvents(events, filters = {}) {
  let result = events;

  if (filters.event_type) {
    result = result.filter(e => e.event_type === filters.event_type);
  }

  if (filters.user_email) {
    result = result.filter(e => e.user_email === filters.user_email);
  }

  if (filters.load_number) {
    result = result.filter(e => e.load_number === filters.load_number);
  }

  if (filters.driver_name) {
    result = result.filter(e => e.driver_name === filters.driver_name);
  }

  if (filters.date_from) {
    const fromDate = new Date(filters.date_from);
    result = result.filter(e => new Date(e.timestamp) >= fromDate);
  }

  if (filters.date_to) {
    const toDate = new Date(filters.date_to);
    toDate.setHours(23, 59, 59, 999);
    result = result.filter(e => new Date(e.timestamp) <= toDate);
  }

  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(e =>
      e.load_number?.toLowerCase().includes(q) ||
      e.driver_name?.toLowerCase().includes(q) ||
      e.user_name?.toLowerCase().includes(q) ||
      e.user_email?.toLowerCase().includes(q) ||
      EVENT_TYPE_LABELS[e.event_type]?.toLowerCase().includes(q)
    );
  }

  return result;
}

/**
 * Get events related to a specific load
 */
export function getLoadHistory(events, loadId) {
  return events.filter(e => e.load_id === loadId).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Get events related to a specific driver
 */
export function getDriverHistory(events, driverId) {
  return events.filter(e => e.driver_id === driverId).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Get events related to a specific user
 */
export function getUserActivity(events, userEmail) {
  return events.filter(e => e.user_email === userEmail).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Format event description
 */
export function formatEventDescription(event) {
  const label = EVENT_TYPE_LABELS[event.event_type] || event.event_type;

  let description = `${label}`;

  if (event.load_number) {
    description += ` - Load #${event.load_number}`;
  }

  if (event.driver_name && !description.includes(event.driver_name)) {
    description += ` - ${event.driver_name}`;
  }

  if (event.details && typeof event.details === "object") {
    if (event.details.customer) {
      description += ` (${event.details.customer})`;
    }
  }

  return description;
}