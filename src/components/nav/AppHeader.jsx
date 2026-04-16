// src/components/nav/AppHeader.jsx
import React from "react";
import { LayoutPanelLeft } from "lucide-react";
import TopBar from "@/components/nav/TopBar";

export default function AppHeader({ pageTitle, onOpenNav }) {
  return (
    <header className="border-b border-[#1b2540] bg-[#020b2a] text-white">
      <div className="flex min-h-[80px] items-center justify-between gap-3 px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white lg:hidden"
            onClick={onOpenNav}
            aria-label="Open file stack navigation"
          >
            <LayoutPanelLeft className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5d8cff]">
              DADSON FLEETOPS
            </div>
            <div className="mt-1 truncate text-[18px] font-semibold leading-none lg:text-[34px]">
              {pageTitle}
            </div>
          </div>
        </div>

        <TopBar />
      </div>
    </header>
  );
}