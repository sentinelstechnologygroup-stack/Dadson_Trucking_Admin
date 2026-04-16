// src/pages.config.jsx
import Dashboard from "@/pages/Dashboard";
import Loads from "@/pages/Loads";
import Dispatch from "@/pages/Dispatch";
import Drivers from "@/pages/Drivers";
import Customers from "@/pages/Customers";
import Documents from "@/pages/Documents";
import Settlements from "@/pages/Settlements";
import Issues from "@/pages/Issues";
import FleetMaintenance from "@/pages/FleetMaintenance";
import Analytics from "@/pages/Analytics";
import Reporting from "@/pages/Reporting";
import Notifications from "@/pages/Notifications";
import Settings from "@/pages/Settings";
import AppLayout from "@/layout/AppLayout";

export const pagesConfig = {
  Layout: AppLayout,
  mainPage: "dashboard",
  Pages: {
    dashboard: Dashboard,
    loads: Loads,
    dispatch: Dispatch,
    drivers: Drivers,
    customers: Customers,
    documents: Documents,
    settlements: Settlements,
    issues: Issues,
    "fleet-maintenance": FleetMaintenance,
    analytics: Analytics,
    reporting: Reporting,
    notifications: Notifications,
    settings: Settings,
  },
};