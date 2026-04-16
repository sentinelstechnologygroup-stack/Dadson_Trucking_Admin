/**
 * Role-Based Access Control (RBAC) System
 * Defines roles and their permissions for the platform
 */

export const ROLES = {
  ADMIN: 'admin',
  DISPATCHER: 'dispatcher',
  OPERATIONS_MANAGER: 'operations_manager',
  DRIVER: 'driver',
  READ_ONLY: 'read_only',
};

export const ROLE_LABELS = {
  admin: 'Company Admin',
  dispatcher: 'Dispatcher',
  operations_manager: 'Operations Manager',
  driver: 'Driver',
  read_only: 'Read Only',
};

/**
 * Permission definitions per role
 * Each role has access to specific sections
 */
export const ROLE_PERMISSIONS = {
  admin: {
    dashboard: true,
    loads: true,
    drivers: true,
    customers: true,
    documents: true,
    settlements: true,
    issues: true,
    notifications: true,
    fleet_maintenance: true,
    analytics: true,
    reporting: true,
    settings: true,
    users: true,
    create_load: true,
    edit_load: true,
    delete_load: true,
    create_driver: true,
    edit_driver: true,
    create_customer: true,
    edit_customer: true,
    approve_documents: true,
    approve_settlements: true,
    resolve_issues: true,
  },
  dispatcher: {
    dashboard: true,
    loads: true,
    drivers: true,
    customers: true,
    documents: true,
    issues: true,
    notifications: true,
    analytics: false,
    reporting: false,
    settings: false,
    users: false,
    create_load: true,
    edit_load: true,
    delete_load: false,
    create_driver: false,
    edit_driver: false,
    create_customer: false,
    edit_customer: false,
    approve_documents: false,
    approve_settlements: false,
    resolve_issues: true,
  },
  operations_manager: {
    dashboard: true,
    loads: true,
    drivers: true,
    customers: true,
    documents: true,
    settlements: true,
    issues: true,
    notifications: true,
    fleet_maintenance: true,
    analytics: true,
    reporting: true,
    settings: false,
    users: false,
    create_load: false,
    edit_load: false,
    delete_load: false,
    create_driver: false,
    edit_driver: false,
    create_customer: false,
    edit_customer: false,
    approve_documents: true,
    approve_settlements: true,
    resolve_issues: true,
  },
  driver: {
    dashboard: false,
    loads: true,
    drivers: false,
    customers: false,
    documents: true,
    settlements: true,
    issues: false,
    notifications: true,
    fleet_maintenance: false,
    analytics: false,
    reporting: false,
    settings: false,
    users: false,
    create_load: false,
    edit_load: false,
    delete_load: false,
    create_driver: false,
    edit_driver: false,
    create_customer: false,
    edit_customer: false,
    approve_documents: false,
    approve_settlements: false,
    resolve_issues: false,
  },
  read_only: {
    dashboard: true,
    loads: true,
    drivers: true,
    customers: true,
    documents: true,
    settlements: true,
    issues: true,
    notifications: true,
    fleet_maintenance: true,
    analytics: true,
    reporting: true,
    settings: false,
    users: false,
    create_load: false,
    edit_load: false,
    delete_load: false,
    create_driver: false,
    edit_driver: false,
    create_customer: false,
    edit_customer: false,
    approve_documents: false,
    approve_settlements: false,
    resolve_issues: false,
  },
};

/**
 * Navigation items visibility by role
 */
export const ROLE_NAVIGATION = {
  admin: [
    'Dashboard',
    'Loads',
    'Drivers',
    'Customers',
    'Documents',
    'Settlements',
    'Issues',
    'Notifications',
    'FleetMaintenance',
    'Analytics',
    'Reporting',
    'Settings',
  ],
  dispatcher: [
    'Dashboard',
    'Loads',
    'Drivers',
    'Customers',
    'Documents',
    'Issues',
    'Notifications',
  ],
  operations_manager: [
    'Dashboard',
    'Loads',
    'Drivers',
    'Customers',
    'Documents',
    'Settlements',
    'Issues',
    'Notifications',
    'FleetMaintenance',
    'Analytics',
    'Reporting',
  ],
  driver: [
    'Loads',
    'Documents',
    'Settlements',
    'Notifications',
  ],
  read_only: [
    'Dashboard',
    'Loads',
    'Drivers',
    'Customers',
    'Documents',
    'Settlements',
    'Issues',
    'Notifications',
    'FleetMaintenance',
    'Analytics',
    'Reporting',
  ],
};

/**
 * Check if a role has permission for an action
 * @param {string} role - User role
 * @param {string} permission - Permission key
 * @returns {boolean}
 */
export function hasPermission(role, permission) {
  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) return false;
  return permissions[permission] === true;
}

/**
 * Check if a role can access a page
 * @param {string} role - User role
 * @param {string} page - Page name (e.g., 'Dashboard', 'Loads')
 * @returns {boolean}
 */
export function canAccessPage(role, page) {
  return ROLE_NAVIGATION[role]?.includes(page) ?? false;
}

/**
 * Get all accessible pages for a role
 * @param {string} role - User role
 * @returns {array}
 */
export function getAccessiblePages(role) {
  return ROLE_NAVIGATION[role] || [];
}

/**
 * Get role description
 * @param {string} role - User role
 * @returns {string}
 */
export function getRoleLabel(role) {
  return ROLE_LABELS[role] || role;
}