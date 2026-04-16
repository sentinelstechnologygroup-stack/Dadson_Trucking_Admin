import { Search, X, ChevronDown } from "lucide-react";
import { useState } from "react";

const SAVED_VIEWS = [
  { id: "all",           label: "All Loads" },
  { id: "active",        label: "Active" },
  { id: "needs_action",  label: "Needs Action" },
  { id: "missing_docs",  label: "Missing Docs" },
  { id: "exceptions",    label: "Exceptions" },
  { id: "completed",     label: "Completed" },
];

const STATUS_OPTIONS = [
  { value: "", label: "Any Status" },
  { value: "draft",        label: "Draft" },
  { value: "assigned",     label: "Assigned" },
  { value: "at_pickup",    label: "At Pickup" },
  { value: "in_transit",   label: "In Transit" },
  { value: "at_delivery",  label: "At Delivery" },
  { value: "delivered",    label: "Delivered" },
  { value: "awaiting_docs",label: "Awaiting Docs" },
  { value: "needs_review", label: "Needs Review" },
  { value: "pod_complete", label: "POD Complete" },
  { value: "exception",    label: "Exception" },
  { value: "closed",       label: "Closed" },
  { value: "cancelled",    label: "Cancelled" },
];

function Select({ value, onChange, options, placeholder }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="h-8 pl-3 pr-8 bg-white border border-slate-200 rounded-md text-sm text-slate-700 outline-none focus:border-blue-400 appearance-none cursor-pointer"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
    </div>
  );
}

export default function LoadsFilterBar({ filters, onChange, drivers, resultCount }) {
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const activeFilterCount = [
    filters.status, filters.driverId, filters.missingDocs, filters.exceptionsOnly, filters.settlementStatus
  ].filter(Boolean).length;

  const clearAll = () => onChange({
    search: "",
    view: "all",
    status: "",
    driverId: "",
    missingDocs: false,
    exceptionsOnly: false,
    settlementStatus: "",
  });

  return (
    <div className="bg-white border-b border-slate-200">
      {/* Saved views row */}
      <div className="px-6 flex items-center gap-0 border-b border-slate-100 overflow-x-auto">
        {SAVED_VIEWS.map(v => (
          <button
            key={v.id}
            onClick={() => onChange({ ...filters, view: v.id })}
            className={`flex-shrink-0 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              filters.view === v.id
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* Search + filters row */}
      <div className="px-6 py-2.5 flex items-center gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={filters.search}
            onChange={e => onChange({ ...filters, search: e.target.value })}
            placeholder="Load #, driver, customer, city…"
            className="w-full h-8 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-md text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-blue-400"
          />
          {filters.search && (
            <button onClick={() => onChange({ ...filters, search: "" })} className="absolute right-2.5 top-1/2 -translate-y-1/2">
              <X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600" />
            </button>
          )}
        </div>

        {/* Quick filters */}
        <Select
          value={filters.status}
          onChange={v => onChange({ ...filters, status: v })}
          options={STATUS_OPTIONS}
          placeholder="Status"
        />

        <div className="relative">
          <select
            value={filters.driverId}
            onChange={e => onChange({ ...filters, driverId: e.target.value })}
            className="h-8 pl-3 pr-8 bg-white border border-slate-200 rounded-md text-sm text-slate-700 outline-none focus:border-blue-400 appearance-none cursor-pointer"
          >
            <option value="">Any Driver</option>
            {drivers.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>

        {/* Toggle filters */}
        <button
          onClick={() => onChange({ ...filters, missingDocs: !filters.missingDocs })}
          className={`h-8 px-3 rounded-md text-xs font-medium border transition-colors ${
            filters.missingDocs
              ? "bg-orange-50 text-orange-700 border-orange-300"
              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
          }`}
        >
          Missing Docs
        </button>

        <button
          onClick={() => onChange({ ...filters, exceptionsOnly: !filters.exceptionsOnly })}
          className={`h-8 px-3 rounded-md text-xs font-medium border transition-colors ${
            filters.exceptionsOnly
              ? "bg-red-50 text-red-700 border-red-300"
              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
          }`}
        >
          Exceptions Only
        </button>

        {/* Active filter count + clear */}
        {activeFilterCount > 0 && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1.5 h-8 px-3 rounded-md text-xs font-medium text-slate-500 hover:text-red-600 border border-slate-200 hover:border-red-200 transition-colors"
          >
            <X className="w-3 h-3" />
            Clear ({activeFilterCount})
          </button>
        )}

        {/* Result count */}
        <span className="text-xs text-slate-400 ml-auto whitespace-nowrap">{resultCount} result{resultCount !== 1 ? "s" : ""}</span>
      </div>
    </div>
  );
}