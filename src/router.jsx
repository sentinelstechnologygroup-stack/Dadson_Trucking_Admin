// src/router.jsx
import React from "react";
import { Navigate, createBrowserRouter } from "react-router-dom";
import AppLayout from "@/layout/AppLayout";

import Dashboard from "@/pages/Dashboard";
import Drivers from "@/pages/Drivers";
import Loads from "@/pages/Loads";
import Dispatch from "@/pages/Dispatch";
import Customers from "@/pages/Customers";
import Settlements from "@/pages/Settlements";
import Documents from "@/pages/Documents";
import Compliance from "@/pages/Compliance";
import Maintenance from "@/pages/Maintenance";
import Analytics from "@/pages/Analytics";
import Reporting from "@/pages/Reporting";
import Notifications from "@/pages/Notifications";
import Settings from "@/pages/Settings";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <Dashboard /> },
      { path: "drivers", element: <Drivers /> },
      { path: "loads", element: <Loads /> },
      { path: "dispatch", element: <Dispatch /> },
      { path: "customers", element: <Customers /> },
      { path: "settlements", element: <Settlements /> },
      { path: "documents", element: <Documents /> },
      { path: "compliance", element: <Compliance /> },
      { path: "maintenance", element: <Maintenance /> },
      { path: "analytics", element: <Analytics /> },
      { path: "reporting", element: <Reporting /> },
      { path: "notifications", element: <Notifications /> },
      { path: "settings", element: <Settings /> },
    ],
  },
]);

export default router;