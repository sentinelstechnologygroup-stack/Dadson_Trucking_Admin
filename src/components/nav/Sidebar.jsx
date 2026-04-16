// src/components/nav/Sidebar.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import clsx from "clsx";
import NAV_ROUTES from "@/components/nav/routes.meta";

export default function Sidebar({ mobileOpen = false, onNavigate }) {
  const location = useLocation();

  return (
    <>
      <aside
        className={clsx(
          "hidden h-screen w-[272px] shrink-0 border-r border-[#14213d] bg-[#020b2a] text-white lg:flex lg:flex-col",
        )}
      >
        <div className="border-b border-white/10 px-5 py-6">
          <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[#5d8cff]">
            DADSON
          </div>
          <div className="mt-2 text-[31px] leading-none font-semibold tracking-tight">
            FleetOps Admin
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {NAV_ROUTES.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;

              return (
                <Link
                  key={item.key}
                  to={item.path}
                  className={clsx(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                    active
                      ? "bg-[#3155e7] text-white"
                      : "text-slate-200 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden" onClick={onNavigate} />
      ) : null}

      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-50 w-[272px] border-r border-[#14213d] bg-[#020b2a] text-white transition-transform duration-200 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="border-b border-white/10 px-5 py-6">
          <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[#5d8cff]">
            DADSON
          </div>
          <div className="mt-2 text-[31px] leading-none font-semibold tracking-tight">
            FleetOps Admin
          </div>
        </div>

        <nav className="overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {NAV_ROUTES.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;

              return (
                <Link
                  key={item.key}
                  to={item.path}
                  onClick={onNavigate}
                  className={clsx(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                    active
                      ? "bg-[#3155e7] text-white"
                      : "text-slate-200 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </aside>
    </>
  );
}