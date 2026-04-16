// src/components/admin/AdminLayout.jsx
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Lock } from "lucide-react";
import Sidebar from "@/components/admin/Sidebar";
import TopBar from "@/components/admin/TopBar";
import { canAccessPage } from "@/components/auth/permissions";
import { getCurrentSessionUser } from "@/repositories/fleetops/sessionRepository";

const PAGE_META = {
  "/Dashboard": { title: "Dashboard", breadcrumbs: [{ label: "Dashboard" }] },
  "/Loads": { title: "Loads", breadcrumbs: [{ label: "Loads" }] },
  "/Drivers": { title: "Drivers", breadcrumbs: [{ label: "Drivers" }] },
  "/Documents": { title: "Documents", breadcrumbs: [{ label: "Documents" }] },
  "/Settlements": { title: "Settlements", breadcrumbs: [{ label: "Settlements" }] },
  "/Issues": { title: "Issues", breadcrumbs: [{ label: "Issues" }] },
  "/Notifications": { title: "Notifications", breadcrumbs: [{ label: "Notifications" }] },
  "/Settings": { title: "Settings", breadcrumbs: [{ label: "Settings" }] },
};

export default function AdminLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const sessionUser = await getCurrentSessionUser();
        const role = sessionUser?.role || "read_only";
        const pageName = location.pathname.replace(/^\//, "").split("/")[0] || "Dashboard";
        if (mounted) {
          setUser(sessionUser);
          setHasAccess(canAccessPage(role, pageName));
        }
      } catch {
        if (mounted) {
          setUser(null);
          setHasAccess(false);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    setSidebarOpen(false);
    return () => { mounted = false; }
  }, [location.pathname]);

  const loadDetailMatch = location.pathname.match(/^\/Loads\/(.+)$/);
  const currentMeta = loadDetailMatch
    ? { title: "Load Detail", breadcrumbs: [{ label: "Loads", path: "/Loads" }, { label: "Load Detail" }] }
    : PAGE_META[location.pathname] || { title: "Admin", breadcrumbs: [] };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-blue-700 rounded-full animate-spin" />
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50 p-6">
        <div className="text-center max-w-sm">
          <Lock className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Access Denied</h1>
          <p className="text-sm text-slate-600 mb-6">
            Your role does not have access to this section.
          </p>
          <a href="/Dashboard" className="inline-block h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors leading-9">
            Return to Dashboard
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <TopBar
          onMenuToggle={() => setSidebarOpen(true)}
          pageTitle={currentMeta.title}
          breadcrumbs={currentMeta.breadcrumbs}
          user={user}
        />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
