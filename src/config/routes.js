// src/config/routes.js
export const ROUTES = {
  login: "/login",
  dashboard: "/dashboard",
  drivers: "/drivers",
  loads: "/loads",
  dispatch: "/dispatch",
  customers: "/customers",
  settlements: "/settlements",
  documents: "/documents",
  compliance: "/compliance",
  maintenance: "/maintenance",
  analytics: "/analytics",
  reporting: "/reporting",
  notifications: "/notifications",
  settings: "/settings",
};

export const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", path: ROUTES.dashboard },
  { key: "drivers", label: "Drivers", path: ROUTES.drivers },
  { key: "loads", label: "Loads", path: ROUTES.loads },
  { key: "dispatch", label: "Dispatch", path: ROUTES.dispatch },
  { key: "customers", label: "Customers", path: ROUTES.customers },
  { key: "settlements", label: "Settlements", path: ROUTES.settlements },
  { key: "documents", label: "Documents", path: ROUTES.documents },
  { key: "compliance", label: "Compliance", path: ROUTES.compliance },
  { key: "maintenance", label: "Maintenance", path: ROUTES.maintenance },
  { key: "analytics", label: "Analytics", path: ROUTES.analytics },
  { key: "reporting", label: "Reporting", path: ROUTES.reporting },
  { key: "notifications", label: "Notifications", path: ROUTES.notifications },
  { key: "settings", label: "Settings", path: ROUTES.settings },
];

export function normalizePath(pathname = "") {
  if (!pathname) return ROUTES.dashboard;

  const clean = pathname
    .trim()
    .replace(/\/+/g, "/")
    .replace(/\/$/, "")
    .toLowerCase();

  if (clean === "") return ROUTES.dashboard;
  if (clean === "/") return ROUTES.dashboard;

  const legacyMap = {
    "/dashboard/": ROUTES.dashboard,
    "/drivers/": ROUTES.drivers,
    "/loads/": ROUTES.loads,
    "/dispatch/": ROUTES.dispatch,
    "/customers/": ROUTES.customers,
    "/settlements/": ROUTES.settlements,
    "/documents/": ROUTES.documents,
    "/compliance/": ROUTES.compliance,
    "/maintenance/": ROUTES.maintenance,
    "/analytics/": ROUTES.analytics,
    "/reporting/": ROUTES.reporting,
    "/notifications/": ROUTES.notifications,
    "/settings/": ROUTES.settings,
    "/login/": ROUTES.login,

    "/Dashboard": ROUTES.dashboard,
    "/Drivers": ROUTES.drivers,
    "/Loads": ROUTES.loads,
    "/Dispatch": ROUTES.dispatch,
    "/Customers": ROUTES.customers,
    "/Settlements": ROUTES.settlements,
    "/Documents": ROUTES.documents,
    "/Compliance": ROUTES.compliance,
    "/Maintenance": ROUTES.maintenance,
    "/Analytics": ROUTES.analytics,
    "/Reporting": ROUTES.reporting,
    "/Notifications": ROUTES.notifications,
    "/Settings": ROUTES.settings,
    "/Login": ROUTES.login,
  };

  return legacyMap[pathname] || legacyMap[clean] || clean;
}