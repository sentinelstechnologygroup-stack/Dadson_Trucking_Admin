// src/components/platform/EmptyPlatformState.jsx
import React from "react";

export default function EmptyPlatformState({
  title = "Module not yet connected",
  message = "This page is intentionally running in a platform-safe interim state while backend wiring is completed.",
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950 p-6">
      <h2 className="text-lg font-semibold text-slate-100">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{message}</p>
      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs text-slate-500">
        Status: UI shell active · auth protected · data contract pending Firebase wiring
      </div>
    </div>
  );
}