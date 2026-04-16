// src/components/nav/nav.config.js
import {
  BarChart3,
  Bell,
  Building2,
  ClipboardList,
  FileText,
  Gauge,
  LayoutDashboard,
  Route,
  Settings,
  ShieldAlert,
  Truck,
  Users,
  Wrench,
} from "lucide-react";

export const NAV_ITEMS = [
  {
    key: "dashboard",
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    key: "drivers",
    label: "Drivers",
    path: "/drivers",
    icon: Users,
  },
  {
    key: "loads",
    label: "Loads",
    path: "/loads",
    icon: Truck,
  },
  {
    key: "dispatch",
    label: "Dispatch",
    path: "/dispatch",
    icon: Route,
  },
  {
    key: "customers",
    label: "Customers",
    path: "/customers",
    icon: Building2,
  },
  {
    key: "settlements",
    label: "Settlements",
    path: "/settlements",
    icon: ClipboardList,
  },
  {
    key: "documents",
    label: "Documents",
    path: "/documents",
    icon: FileText,
  },
  {
    key: "compliance",
    label: "Compliance",
    path: "/compliance",
    icon: ShieldAlert,
  },
  {
    key: "maintenance",
    label: "Maintenance",
    path: "/maintenance",
    icon: Wrench,
  },
  {
    key: "analytics",
    label: "Analytics",
    path: "/analytics",
    icon: BarChart3,
  },
  {
    key: "reporting",
    label: "Reporting",
    path: "/reporting",
    icon: Gauge,
  },
  {
    key: "notifications",
    label: "Notifications",
    path: "/notifications",
    icon: Bell,
  },
  {
    key: "settings",
    label: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

export default NAV_ITEMS;