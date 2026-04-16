// src/components/customers/CustomerCard.jsx
import React from "react";
import {
  Building2,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  ChevronRight,
} from "lucide-react";

function StatusBadge({ status }) {
  const value = String(status || "active").toLowerCase();

  const styles =
    value === "inactive"
      ? "bg-slate-100 text-slate-600"
      : value === "pending"
        ? "bg-amber-50 text-amber-700"
        : "bg-blue-50 text-blue-700";

  return (
    <span className={`inline-flex items-center rounded-full px-2 py-1 text-[11px] font-medium ${styles}`}>
      {value}
    </span>
  );
}

export default function CustomerCard({ customer, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(customer)}
      className="group flex w-full flex-col rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-slate-900">
              {customer.companyName || "Unnamed customer"}
            </h3>
            <StatusBadge status={customer.status} />
          </div>

          <p className="mt-1 text-sm text-slate-600">
            {customer.contactName || "No primary contact"}
          </p>
        </div>

        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-blue-600" />
      </div>

      <div className="mt-4 grid gap-2 text-sm text-slate-500">
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4 shrink-0" />
          <span className="truncate">{customer.phone || "—"}</span>
        </div>

        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 shrink-0" />
          <span className="truncate">{customer.email || "—"}</span>
        </div>

        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0" />
          <span className="truncate">
            {[customer.city, customer.state].filter(Boolean).join(", ") || "—"}
          </span>
        </div>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="flex items-center gap-2 text-slate-500">
              <Building2 className="h-3.5 w-3.5" />
              Active Loads
            </div>
            <div className="mt-1 text-sm font-semibold text-slate-900">
              {customer.activeLoadsCount ?? 0}
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <div className="flex items-center gap-2 text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Completed
            </div>
            <div className="mt-1 text-sm font-semibold text-slate-900">
              {customer.completedLoadsCount ?? 0}
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}