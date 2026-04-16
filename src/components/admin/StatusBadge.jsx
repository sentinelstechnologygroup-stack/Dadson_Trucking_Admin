const STATUS_CONFIG = {
  // Load statuses
  draft:            { label: "Draft",             bg: "bg-slate-100",   text: "text-slate-600",   dot: "bg-slate-400" },
  assigned:         { label: "Assigned",          bg: "bg-blue-100",    text: "text-blue-700",    dot: "bg-blue-500" },
  at_pickup:        { label: "At Pickup",         bg: "bg-violet-100",  text: "text-violet-700",  dot: "bg-violet-500" },
  in_transit:       { label: "In Transit",        bg: "bg-amber-100",   text: "text-amber-700",   dot: "bg-amber-500" },
  at_delivery:      { label: "At Delivery",       bg: "bg-orange-100",  text: "text-orange-700",  dot: "bg-orange-500" },
  delivered:        { label: "Delivered",         bg: "bg-emerald-100", text: "text-emerald-700", dot: "bg-emerald-500" },
  awaiting_docs:    { label: "Awaiting Docs",     bg: "bg-orange-100",  text: "text-orange-700",  dot: "bg-orange-500" },
  needs_review:     { label: "Needs Review",      bg: "bg-amber-100",   text: "text-amber-800",   dot: "bg-amber-500" },
  pod_complete:     { label: "POD Complete",      bg: "bg-emerald-100", text: "text-emerald-800", dot: "bg-emerald-700" },
  closed:           { label: "Closed",            bg: "bg-slate-100",   text: "text-slate-500",   dot: "bg-slate-400" },
  exception:        { label: "Exception",         bg: "bg-red-100",     text: "text-red-700",     dot: "bg-red-500" },
  cancelled:        { label: "Cancelled",         bg: "bg-slate-100",   text: "text-slate-500",   dot: "bg-slate-300" },
  // Driver statuses
  available:        { label: "Available",         bg: "bg-emerald-100", text: "text-emerald-700", dot: "bg-emerald-500" },
  on_load:          { label: "On Load",           bg: "bg-blue-100",    text: "text-blue-700",    dot: "bg-blue-500" },
  off_duty:         { label: "Off Duty",          bg: "bg-slate-100",   text: "text-slate-600",   dot: "bg-slate-400" },
  inactive:         { label: "Inactive",          bg: "bg-slate-100",   text: "text-slate-400",   dot: "bg-slate-300" },
  // Document statuses
  pending:          { label: "Pending",           bg: "bg-amber-100",   text: "text-amber-700",   dot: "bg-amber-500" },
  approved:         { label: "Approved",          bg: "bg-emerald-100", text: "text-emerald-700", dot: "bg-emerald-500" },
  rejected:         { label: "Rejected",          bg: "bg-red-100",     text: "text-red-700",     dot: "bg-red-500" },
  // Settlement statuses
  paid:             { label: "Paid",              bg: "bg-emerald-100", text: "text-emerald-700", dot: "bg-emerald-500" },
  settlement_ready: { label: "Settlement Ready",  bg: "bg-teal-100",    text: "text-teal-700",    dot: "bg-teal-500" },
  // Issue priority
  low:              { label: "Low",               bg: "bg-slate-100",   text: "text-slate-600",   dot: "bg-slate-400" },
  medium:           { label: "Medium",            bg: "bg-amber-100",   text: "text-amber-700",   dot: "bg-amber-500" },
  high:             { label: "High",              bg: "bg-orange-100",  text: "text-orange-700",  dot: "bg-orange-500" },
  critical:         { label: "Critical",          bg: "bg-red-100",     text: "text-red-700",     dot: "bg-red-500" },
  // Issue statuses
  open:             { label: "Open",              bg: "bg-red-100",     text: "text-red-700",     dot: "bg-red-500" },
  in_progress:      { label: "In Progress",       bg: "bg-blue-100",    text: "text-blue-700",    dot: "bg-blue-500" },
  resolved:         { label: "Resolved",          bg: "bg-emerald-100", text: "text-emerald-700", dot: "bg-emerald-500" },
};

export default function StatusBadge({ status, showDot = true, className = "" }) {
  const config = STATUS_CONFIG[status] || { label: status, bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400" };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${config.bg} ${config.text} ${className}`}>
      {showDot && <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${config.dot}`} />}
      {config.label}
    </span>
  );
}