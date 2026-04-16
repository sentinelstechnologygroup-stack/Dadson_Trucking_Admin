// src/components/layout/AdminHeader.jsx
import React from "react";
import { LayoutPanelLeft } from "lucide-react";
import { useLocation } from "react-router-dom";
import UserMenu from "@/components/layout/UserMenu";
import { NAV_ITEMS } from "@/config/routes";

function getPageTitle(pathname) {
  const match = NAV_ITEMS.find((item) => item.path === pathname);
  return match?.label || "FleetOps Admin";
}

export default function AdminHeader({ onOpenMobileNav }) {
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
      <div className="flex min-h-[72px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-100 lg:hidden"
            aria-label="Open file stack navigation"
          >
            <LayoutPanelLeft className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
              Dadson FleetOps
            </div>
            <h1 className="truncate text-xl font-semibold text-slate-100">
              {pageTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <UserMenu />
        </div>
      </div>
    </header>
  );
}