// src/App.jsx
import React, { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import AdminLayout from "@/components/layout/AdminLayout";
import { ROUTES, normalizePath } from "@/config/routes";

import LoginPage from "@/pages/Login";
import DashboardPage from "@/pages/Dashboard";
import DriversPage from "@/pages/Drivers";
import LoadsPage from "@/pages/Loads";
import DispatchPage from "@/pages/Dispatch";
import CustomersPage from "@/pages/Customers";
import SettlementsPage from "@/pages/Settlements";
import DocumentsPage from "@/pages/Documents";
import CompliancePage from "@/pages/Compliance";
import MaintenancePage from "@/pages/Maintenance";
import AnalyticsPage from "@/pages/Analytics";
import ReportingPage from "@/pages/Reporting";
import NotificationsPage from "@/pages/Notifications";
import SettingsPage from "@/pages/Settings";

function RouteNormalizer() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const normalized = normalizePath(location.pathname);
    if (normalized !== location.pathname) {
      navigate(normalized, { replace: true });
    }
  }, [location.pathname, navigate]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteNormalizer />

      <Routes>
        <Route path={ROUTES.login} element={<LoginPage />} />

        <Route path="/" element={<Navigate to={ROUTES.dashboard} replace />} />

        <Route
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path={ROUTES.dashboard} element={<DashboardPage />} />
          <Route path={ROUTES.drivers} element={<DriversPage />} />
          <Route path={ROUTES.loads} element={<LoadsPage />} />
          <Route path={ROUTES.dispatch} element={<DispatchPage />} />
          <Route path={ROUTES.customers} element={<CustomersPage />} />
          <Route path={ROUTES.settlements} element={<SettlementsPage />} />
          <Route path={ROUTES.documents} element={<DocumentsPage />} />
          <Route path={ROUTES.compliance} element={<CompliancePage />} />
          <Route path={ROUTES.maintenance} element={<MaintenancePage />} />
          <Route path={ROUTES.analytics} element={<AnalyticsPage />} />
          <Route path={ROUTES.reporting} element={<ReportingPage />} />
          <Route path={ROUTES.notifications} element={<NotificationsPage />} />
          <Route path={ROUTES.settings} element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.dashboard} replace />} />
      </Routes>
    </BrowserRouter>
  );
}