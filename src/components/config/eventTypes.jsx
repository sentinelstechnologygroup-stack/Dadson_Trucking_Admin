/**
 * Event Types Configuration
 * Centralized definition of all trackable events
 */

export const EVENT_TYPES = {
  LOAD_CREATED: "load_created",
  LOAD_UPDATED: "load_updated",
  DRIVER_ASSIGNED: "driver_assigned",
  DRIVER_REASSIGNED: "driver_reassigned",
  DRIVER_STATUS_CHANGED: "driver_status_changed",
  PICKUP_COMPLETED: "pickup_completed",
  BOL_UPLOADED: "bol_uploaded",
  POD_UPLOADED: "pod_uploaded",
  DRIVER_SIGNATURE_CAPTURED: "driver_signature_captured",
  RECEIVER_SIGNATURE_CAPTURED: "receiver_signature_captured",
  DELIVERY_COMPLETED: "delivery_completed",
  DOCUMENT_UPLOADED: "document_uploaded",
  DOCUMENT_APPROVED: "document_approved",
  DOCUMENT_REJECTED: "document_rejected",
  ISSUE_CREATED: "issue_created",
  ISSUE_RESOLVED: "issue_resolved",
  SETTLEMENT_APPROVED: "settlement_approved",
  SETTLEMENT_PAID: "settlement_paid",
  MAINTENANCE_RECORD_ADDED: "maintenance_record_added",
};

export function getEventTypeLabel(eventType) {
  const labels = {
    load_created: "Load Created",
    load_updated: "Load Updated",
    driver_assigned: "Driver Assigned",
    driver_reassigned: "Driver Reassigned",
    driver_status_changed: "Driver Status Changed",
    document_uploaded: "Document Uploaded",
    document_approved: "Document Approved",
    document_rejected: "Document Rejected",
    issue_created: "Issue Created",
    issue_resolved: "Issue Resolved",
    settlement_approved: "Settlement Approved",
    settlement_paid: "Settlement Paid",
    maintenance_record_added: "Maintenance Added",
  };
  return labels[eventType] || eventType;
}