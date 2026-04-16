// src/layout/AppLayout.jsx
import React, { useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "@/components/nav/Sidebar";
import AppHeader from "@/components/nav/AppHeader";

function getPageTitle(pathname) {
  if (pathname.startsWith("/dashboard")) return "Dashboard";
  if (pathname.startsWith("/drivers")) return "Drivers";
  if (pathname.startsWith("/loads")) return "Loads";
  if (pathname.startsWith("/dispatch")) return "Dispatch";
  if (pathname.startsWith("/customers")) return "Customers";
  if (pathname.startsWith("/settlements")) return "Settlements";
  if (pathname.startsWith("/documents")) return "Documents";
  if (pathname.startsWith("/compliance")) return "Compliance";
  if (pathname.startsWith("/maintenance")) return "Maintenance";
  if (pathname.startsWith("/analytics")) return "Analytics";
  if (pathname.startsWith("/reporting")) return "Reporting";
  if (pathname.startsWith("/notifications")) return "Notifications";
  if (pathname.startsWith("/settings")) return "Settings";
  return "Dashboard";
}

export default function AppLayout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pageTitle = useMemo(() => getPageTitle(location.pathname), [location.pathname]);

  return (
    <div className="min-h-screen bg-[#0b1020] text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <AppHeader pageTitle={pageTitle} onOpenNav={() => setMobileOpen(true)} />

          <main className="min-w-0 flex-1 bg-[#f4f7fb]">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}