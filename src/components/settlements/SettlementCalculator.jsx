import { DollarSign, AlertCircle, CheckCircle2 } from "lucide-react";

const STATUS_CONFIG = {
  blocked:          { label: "Blocked",           icon: AlertCircle, color: "text-red-600",    bg: "bg-red-50" },
  needs_review:     { label: "Needs Review",      icon: AlertCircle, color: "text-amber-600",  bg: "bg-amber-50" },
  ready:            { label: "Ready for Settlement", icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
  approved:         { label: "Approved",          icon: CheckCircle2, color: "text-blue-600",  bg: "bg-blue-50" },
  paid:             { label: "Paid",              icon: CheckCircle2, color: "text-teal-600",  bg: "bg-teal-50" },
};

/**
 * Determine settlement status based on load state
 */
export function getSettlementStatus(load) {
  // Delivery not confirmed
  if (!["delivered", "pod_complete", "closed"].includes(load.status)) {
    return "blocked";
  }

  // Missing critical documents
  if (!load.has_bol || !load.has_pod || !load.has_driver_signature || !load.has_receiver_signature) {
    return "needs_review";
  }

  // Exception or manual review needed
  if (["exception", "needs_review"].includes(load.status)) {
    return "needs_review";
  }

  // All checks pass
  return "ready";
}

/**
 * Calculate driver settlement pay
 */
export function calculateSettlementPay(load) {
  const baseRate = load.rate || 0;
  const miles = load.miles || 0;

  // Load pay (e.g., $2/mile or flat rate)
  const loadPay = miles > 0 ? miles * 1.5 : baseRate;

  // Fuel adjustment (simple: deduct ~$0.10 per mile)
  const fuelAdjustment = miles > 0 ? miles * -0.1 : 0;

  // Accessorials (e.g., detention, special handling) — placeholder
  const accessorials = 0;

  return {
    loadPay: Math.round(loadPay * 100) / 100,
    fuelAdjustment: Math.round(fuelAdjustment * 100) / 100,
    accessorials: Math.round(accessorials * 100) / 100,
    total: Math.round((loadPay + fuelAdjustment + accessorials) * 100) / 100,
  };
}

export default function SettlementCalculator({ load, compact = false }) {
  const status = getSettlementStatus(load);
  const config = STATUS_CONFIG[status];
  const { Icon } = config;

  const pay = calculateSettlementPay(load);

  if (compact) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Settlement Total</span>
          <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded ${config.color} ${config.bg}`}>
            {config.label}
          </span>
        </div>
        <div className="text-2xl font-bold text-slate-900 tabular-nums">${pay.total.toFixed(2)}</div>
        <div className="text-xs text-slate-500 mt-1">
          Load: ${pay.loadPay.toFixed(2)} · Fuel: ${pay.fuelAdjustment.toFixed(2)}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className={`flex items-center justify-between px-4 py-3 border-b border-slate-100 ${config.bg}`}>
        <div className="flex items-center gap-2">
          <DollarSign className={`w-4 h-4 ${config.color}`} />
          <h3 className="text-sm font-bold text-slate-800">Settlement Calculator</h3>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-white border border-slate-200">
          <Icon className={`w-3.5 h-3.5 ${config.color}`} />
          <span className={`text-xs font-bold ${config.color}`}>{config.label}</span>
        </div>
      </div>

      {/* Breakdown */}
      <div className="p-4 space-y-3">
        {/* Load Pay */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700">Load Pay</span>
          <span className="text-sm font-bold text-slate-900 tabular-nums">${pay.loadPay.toFixed(2)}</span>
        </div>

        {/* Fuel Adjustment */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700">Fuel Adjustment</span>
          <span className="text-sm font-bold text-red-600 tabular-nums">${pay.fuelAdjustment.toFixed(2)}</span>
        </div>

        {/* Accessorials */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700">Accessorials</span>
          <span className="text-sm font-bold text-emerald-600 tabular-nums">+${pay.accessorials.toFixed(2)}</span>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-200 pt-3" />

        {/* Total */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-slate-800">Settlement Total</span>
          <span className="text-lg font-bold text-slate-900 tabular-nums">${pay.total.toFixed(2)}</span>
        </div>
      </div>

      {/* Status message */}
      {status === "blocked" && (
        <div className="px-4 py-2 bg-red-50 border-t border-red-200 text-xs text-red-700 font-medium">
          ⚠️ Settlement blocked — delivery not confirmed
        </div>
      )}
      {status === "needs_review" && (
        <div className="px-4 py-2 bg-amber-50 border-t border-amber-200 text-xs text-amber-700 font-medium">
          🔍 Pending manual review — missing required documents
        </div>
      )}
      {status === "ready" && (
        <div className="px-4 py-2 bg-emerald-50 border-t border-emerald-200 text-xs text-emerald-700 font-medium">
          ✓ Ready for settlement — all requirements met
        </div>
      )}
    </div>
  );
}