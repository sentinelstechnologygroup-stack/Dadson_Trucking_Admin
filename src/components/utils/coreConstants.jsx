/**
 * Core Constants
 * Central reference for all constant values used across the application
 */

// Page routes
export const ROUTES = {
  DASHBOARD: "/Dashboard",
  LOADS: "/Loads",
  LOAD_DETAIL: "/Loads/:id",
  DRIVERS: "/Drivers",
  CUSTOMERS: "/Customers",
  DOCUMENTS: "/Documents",
  SETTLEMENTS: "/Settlements",
  ISSUES: "/Issues",
  NOTIFICATIONS: "/Notifications",
  FLEET_MAINTENANCE: "/FleetMaintenance",
  ANALYTICS: "/Analytics",
  REPORTING: "/Reporting",
  SETTINGS: "/Settings",
  COMPANY_SETTINGS: "/CompanySettings",
  ONBOARDING: "/onboarding",
};

// Component import paths
export const COMPONENT_PATHS = {
  SIDEBAR: "@/components/admin/Sidebar",
  TOP_BAR: "@/components/admin/TopBar",
  STATUS_BADGE: "@/components/admin/StatusBadge",
  PERMISSION_GATE: "@/components/auth/PermissionGate",
  DOCUMENT_VALIDATION: "@/components/documents/DocumentValidationIndicator",
  EVENT_TIMELINE: "@/components/events/EventTimeline",
  AUDIT_LOG_TAB: "@/components/settings/AuditLogTab",
};

// Entity names
export const ENTITIES = {
  USER: "User",
  COMPANY: "Company",
  DRIVER: "Driver",
  LOAD: "Load",
  CUSTOMER: "Customer",
  VEHICLE: "Vehicle",
  DOCUMENT: "Document",
  SETTLEMENT: "Settlement",
  ISSUE: "Issue",
  MAINTENANCE_SCHEDULE: "MaintenanceSchedule",
  MAINTENANCE_HISTORY: "MaintenanceHistory",
  DRIVER_COMPLIANCE: "DriverCompliance",
  OPERATIONAL_EVENT: "OperationalEvent",
  ROUTE_INTELLIGENCE: "RouteIntelligence",
  ROUTE_CORRIDOR_HISTORY: "RouteCorridorHistory",
  NOTIFICATION: "Notification",
  AUDIT_LOG: "AuditLog",
  SUBSCRIPTION: "Subscription",
  COMPANY_SETTINGS: "CompanySettings",
};

// Data fetch limits
export const FETCH_LIMITS = {
  LOADS_DEFAULT: 200,
  LOADS_MAX: 500,
  DRIVERS_DEFAULT: 100,
  DOCUMENTS_DEFAULT: 100,
  EVENTS_DEFAULT: 500,
  EVENTS_MAX: 1000,
  SETTLEMENTS_DEFAULT: 200,
  ISSUES_DEFAULT: 200,
};

// Table pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 50,
  COMPACT_PAGE_SIZE: 20,
  LARGE_PAGE_SIZE: 100,
};

// Time ranges
export const TIME_RANGES = {
  LAST_24_HOURS: 24 * 60 * 60 * 1000,
  LAST_7_DAYS: 7 * 24 * 60 * 60 * 1000,
  LAST_30_DAYS: 30 * 24 * 60 * 60 * 1000,
  LAST_90_DAYS: 90 * 24 * 60 * 60 * 1000,
};