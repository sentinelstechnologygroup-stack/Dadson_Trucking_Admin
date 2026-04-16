// src/components/admin/Sidebar.jsx
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  DollarSign,
  FileText,
  LayoutDashboard,
  Package,
  Settings,
  Truck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { getAccessiblePages } from "@/components/auth/permissions";
import { getCurrentSessionUser } from "@/repositories/fleetops/sessionRepository";
import {
  listOpenIssuesForShell,
  listUnreadNotifications,
} from "@/repositories/fleetops/notificationsRepository";

const ALL_NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/Dashboard", page: "Dashboard" },
  { label: "Loads", icon: Package, path: "/Loads", page: "Loads" },
  { label: "Drivers", icon: Users, path: "/Drivers", page: "Drivers" },
  { label: "Customers", icon: Users, path: "/Customers", page: "Customers" },
  { label: "Documents", icon: FileText, path: "/Documents", page: "Documents" },
  { label: "Settlements", icon: DollarSign, path: "/Settlements", page: "Settlements" },
  { label: "Issues", icon: AlertTriangle, path: "/Issues", page: "Issues" },
  { label: "Fleet Maintenance", icon: Wrench, path: "/FleetMaintenance", page: "FleetMaintenance" },
  { label: "Analytics", icon: BarChart3, path: "/Analytics", page: "Analytics" },
  { label: "Reporting", icon: BookOpen, path: "/Reporting", page: "Reporting" },
  { label: "Notifications", icon: Bell, path: "/Notifications", page: "Notifications" },
  { label: "Settings", icon: Settings, path: "/Settings", page: "Settings" },
];

export default function Sidebar({ open, onClose }) {
  const location = useLocation();
  const [navItems, setNavItems] = useState(ALL_NAV_ITEMS);
  const [unreadCount, setUnreadCount] = useState(0);
  const [openIssues, setOpenIssues] = useState(0);

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        const user = await getCurrentSessionUser();
        const accessiblePages = getAccessiblePages(user?.role || "read_only");
        if (mounted) {
          setNavItems(ALL_NAV_ITEMS.filter((item) => accessiblePages.includes(item.page)));
        }
      } catch {
        if (mounted) setNavItems(ALL_NAV_ITEMS);
      }
    }
    init();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    async function loadCounts() {
      try {
        const [notifications, issues] = await Promise.all([
          listUnreadNotifications().catch(() => []),
          listOpenIssuesForShell().catch(() => []),
        ]);
        if (mounted) {
          setUnreadCount(notifications.length);
          setOpenIssues(issues.length);
        }
      } catch {
        if (mounted) {
          setUnreadCount(0);
          setOpenIssues(0);
        }
      }
    }
    loadCounts();
    return () => { mounted = false; };
  }, [location.pathname]);

  const navContent = (
    <>
      <div className="h-14 flex items-center px-4 border-b border-slate-800 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-700 rounded-lg flex items-center justify-center flex-shrink-0">
            <Truck className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-white font-bold text-sm leading-tight">DADSON</div>
            <div className="text-slate-400 text-xs leading-tight">FleetOps Admin</div>
          </div>
        </div>
        {onClose ? (
          <button onClick={onClose} className="ml-auto p-1 text-slate-400 hover:text-white lg:hidden">
            <X className="w-4 h-4" />
          </button>
        ) : null}
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
        {navItems.map(({ label, icon: Icon, path }) => {
          const isActive = location.pathname === path || location.pathname.startsWith(`${path}/`);
          return (
            <Link
              key={path}
              to={path}
              onClick={onClose}
              className={`flex items-center gap-3 h-9 px-3 rounded-md text-sm font-medium transition-colors relative ${
                isActive ? "bg-blue-700 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
              {label === "Notifications" && unreadCount > 0 ? (
                <span className="ml-auto bg-red-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              ) : null}
              {label === "Issues" && openIssues > 0 ? (
                <span className="ml-auto bg-orange-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                  {openIssues > 99 ? "99+" : openIssues}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-3 border-t border-slate-800 flex-shrink-0 space-y-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0 animate-pulse" />
          <span className="text-xs text-slate-400">Firebase Connected</span>
        </div>
        {openIssues > 0 ? (
          <div className="flex items-center gap-2 px-2.5 py-1.5 bg-red-900/40 border border-red-800/50 rounded-md">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
            <span className="text-xs text-red-400 font-medium">
              {openIssues} open issue{openIssues !== 1 ? "s" : ""}
            </span>
          </div>
        ) : null}
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden lg:flex flex-col w-60 bg-slate-900 h-screen sticky top-0 flex-shrink-0">
        {navContent}
      </aside>
      {open ? (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={onClose} />
          <aside className="relative flex flex-col w-60 bg-slate-900 h-full z-10">
            {navContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
