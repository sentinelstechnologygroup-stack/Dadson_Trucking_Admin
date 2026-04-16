// src/components/layout/AdminSidebar.jsx
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { NAV_ITEMS, ROUTES } from "@/config/routes";
import { useAuth } from "@/context/AuthContext";

function linkClasses({ isActive }) {
  return [
    "flex items-center rounded-xl px-3 py-2 text-sm font-medium transition-colors",
    isActive
      ? "bg-blue-600 text-white"
      : "text-slate-300 hover:bg-slate-800 hover:text-white",
  ].join(" ");
}

export default function AdminSidebar({ onNavigate }) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  async function handleLogout() {
    try {
      await logout?.();
    } catch {
      // no-op
    }
    navigate(ROUTES.login, { replace: true });
    onNavigate?.();
  }

  return (
    <aside className="flex h-full w-full flex-col border-r border-slate-800 bg-slate-950">
      <div className="border-b border-slate-800 px-4 py-5">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
          Dadson
        </div>
        <div className="mt-1 text-lg font-semibold text-slate-100">
          FleetOps Admin
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.key}
            to={item.path}
            className={linkClasses}
            onClick={() => onNavigate?.()}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-800 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full rounded-xl border border-slate-700 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}