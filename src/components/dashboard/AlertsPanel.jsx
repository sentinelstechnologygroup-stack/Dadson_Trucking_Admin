import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, AlertCircle, Info, X, FileText, ExternalLink, ChevronRight } from "lucide-react";
import { differenceInHours, isPast, parseISO } from "date-fns";

// ── Alert generation logic ──────────────────────────────────────────────────

export function generateAlerts(loads, documents, issues) {
  const alerts = [];
  const now = new Date();

  loads.forEach(load => {
    const pickupDate = load.pickup_date ? parseISO(load.pickup_date) : null;
    const deliveryDate = load.delivery_date ? parseISO(load.delivery_date) : null;

    // BOL not uploaded after pickup
    if (
      ["at_pickup", "in_transit", "at_delivery", "delivered"].includes(load.status) &&
      !load.has_bol
    ) {
      alerts.push({
        id: `bol-${load.id}`,
        type: "missing_bol",
        priority: "critical",
        label: "Missing BOL after pickup",
        load_id: load.id,
        load_number: load.load_number,
        driver_name: load.driver_name,
        timestamp: load.updated_date,
      });
    }

    // Driver signature missing after delivery
    if (
      ["delivered", "pod_complete"].includes(load.status) &&
      !load.has_driver_signature
    ) {
      alerts.push({
        id: `dsig-${load.id}`,
        type: "missing_driver_sig",
        priority: "warning",
        label: "Missing driver signature",
        load_id: load.id,
        load_number: load.load_number,
        driver_name: load.driver_name,
        timestamp: load.updated_date,
      });
    }

    // Receiver signature missing after delivery
    if (
      ["delivered", "pod_complete"].includes(load.status) &&
      !load.has_receiver_signature
    ) {
      alerts.push({
        id: `rsig-${load.id}`,
        type: "missing_receiver_sig",
        priority: "warning",
        label: "Missing receiver signature",
        load_id: load.id,
        load_number: load.load_number,
        driver_name: load.driver_name,
        timestamp: load.updated_date,
      });
    }

    // Delivery delayed past ETA
    if (
      deliveryDate &&
      isPast(deliveryDate) &&
      ["assigned", "at_pickup", "in_transit", "at_delivery"].includes(load.status)
    ) {
      const hoursLate = differenceInHours(now, deliveryDate);
      alerts.push({
        id: `late-${load.id}`,
        type: "delivery_delayed",
        priority: hoursLate > 12 ? "critical" : "warning",
        label: `Delivery delayed ${hoursLate}h past ETA`,
        load_id: load.id,
        load_number: load.load_number,
        driver_name: load.driver_name,
        timestamp: deliveryDate.toISOString(),
      });
    }

    // Approaching ETA (within 2 hours)
    if (
      deliveryDate &&
      !isPast(deliveryDate) &&
      differenceInHours(deliveryDate, now) <= 2 &&
      ["in_transit", "at_delivery"].includes(load.status)
    ) {
      const hoursLeft = differenceInHours(deliveryDate, now);
      alerts.push({
        id: `eta-${load.id}`,
        type: "approaching_eta",
        priority: "info",
        label: `Approaching delivery ETA — ${hoursLeft}h remaining`,
        load_id: load.id,
        load_number: load.load_number,
        driver_name: load.driver_name,
        timestamp: deliveryDate.toISOString(),
      });
    }

    // Settlement blocked — delivered but missing docs
    if (
      ["delivered", "awaiting_docs"].includes(load.status) &&
      (!load.has_bol || !load.has_pod || !load.has_driver_signature || !load.has_receiver_signature)
    ) {
      alerts.push({
        id: `settle-${load.id}`,
        type: "settlement_blocked",
        priority: "warning",
        label: "Settlement blocked — missing paperwork",
        load_id: load.id,
        load_number: load.load_number,
        driver_name: load.driver_name,
        timestamp: load.updated_date,
      });
    }
  });

  // Open issues from load
  issues
    .filter(i => i.status === "open" && i.priority === "critical")
    .forEach(issue => {
      alerts.push({
        id: `issue-${issue.id}`,
        type: "driver_issue",
        priority: "critical",
        label: issue.description?.slice(0, 60) || "Driver reported issue",
        load_id: issue.load_id,
        load_number: issue.load_number,
        driver_name: issue.driver_name,
        timestamp: issue.created_date,
      });
    });

  // Rejected documents
  documents
    .filter(d => d.status === "rejected")
    .forEach(doc => {
      alerts.push({
        id: `doc-${doc.id}`,
        type: "doc_rejected",
        priority: "warning",
        label: `Document rejected — ${doc.type?.toUpperCase() || "file"}`,
        load_id: doc.load_id,
        load_number: doc.load_number,
        driver_name: doc.driver_name,
        timestamp: doc.updated_date,
      });
    });

  // Deduplicate by id, sort by priority
  const PORDER = { critical: 0, warning: 1, info: 2 };
  const seen = new Set();
  return alerts
    .filter(a => { if (seen.has(a.id)) return false; seen.add(a.id); return true; })
    .sort((a, b) => (PORDER[a.priority] ?? 9) - (PORDER[b.priority] ?? 9));
}

// ── UI ──────────────────────────────────────────────────────────────────────

const PRIORITY_CONFIG = {
  critical: { Icon: AlertTriangle, bg: "bg-red-50",    border: "border-red-200",   text: "text-red-700",    dot: "bg-red-500",    label: "Critical" },
  warning:  { Icon: AlertCircle,   bg: "bg-amber-50",  border: "border-amber-200", text: "text-amber-700",  dot: "bg-amber-500",  label: "Warning" },
  info:     { Icon: Info,          bg: "bg-blue-50",   border: "border-blue-200",  text: "text-blue-700",   dot: "bg-blue-500",   label: "Info" },
};

import { generateDocumentIntelligenceAlerts } from "@/components/documents/DocumentIntelligenceAlert";

export default function AlertsPanel({ loads = [], documents = [], issues = [], dismissed = [], onDismiss }) {
  // Merge document intelligence alerts with other alerts
  const documentAlerts = generateDocumentIntelligenceAlerts(loads, documents);
  const navigate = useNavigate();

  const alerts = useMemo(
    () => generateAlerts(loads, documents, issues).filter(a => !dismissed.includes(a.id)),
    [loads, documents, issues, dismissed]
  );

  if (alerts.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-slate-400" />
          <h2 className="text-sm font-bold text-slate-700">Automated Alerts</h2>
        </div>
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center mb-2">
            <AlertTriangle className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-sm font-semibold text-slate-600">No active alerts</p>
          <p className="text-xs text-slate-400 mt-0.5">All systems operational</p>
        </div>
      </div>
    );
  }

  const critCount = alerts.filter(a => a.priority === "critical").length;
  const warnCount = alerts.filter(a => a.priority === "warning").length;

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500" />
          <h2 className="text-sm font-bold text-slate-800">Automated Alerts</h2>
          <span className="text-xs font-bold bg-red-500 text-white px-1.5 py-0.5 rounded-full">{alerts.length}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          {critCount > 0 && <span className="text-red-600 font-semibold">{critCount} critical</span>}
          {warnCount > 0 && <span className="text-amber-600 font-semibold">{warnCount} warning</span>}
        </div>
      </div>

      {/* Alert list — capped at 8 visible */}
      <ul className="divide-y divide-slate-100 max-h-[340px] overflow-y-auto">
        {alerts.slice(0, 8).map(alert => {
          const cfg = PRIORITY_CONFIG[alert.priority] || PRIORITY_CONFIG.info;
          const { Icon } = cfg;
          return (
            <li key={alert.id} className={`flex items-start gap-3 px-4 py-3 ${cfg.bg} hover:brightness-[0.97] transition-all`}>
              <div className={`w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 border ${cfg.border}`}>
                <Icon className={`w-3.5 h-3.5 ${cfg.text}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded ${cfg.bg} ${cfg.text} border ${cfg.border}`}>
                    {cfg.label}
                  </span>
                  {alert.load_number && (
                    <span className="text-xs font-mono font-bold text-slate-700">#{alert.load_number}</span>
                  )}
                </div>
                <p className="text-xs font-semibold text-slate-800 mt-0.5">{alert.label}</p>
                {alert.driver_name && (
                  <p className="text-xs text-slate-500 mt-0.5">{alert.driver_name}</p>
                )}
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                {alert.load_id && (
                  <button
                    onClick={() => navigate(`/Loads/${alert.load_id}`)}
                    className="p-1.5 rounded hover:bg-white transition-colors"
                    title="Open Load"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                )}
                <button
                  onClick={() => onDismiss(alert.id)}
                  className="p-1.5 rounded hover:bg-white transition-colors"
                  title="Dismiss"
                >
                  <X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {alerts.length > 8 && (
        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50">
          <button
            onClick={() => navigate("/Issues")}
            className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
          >
            View all {alerts.length} alerts <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}