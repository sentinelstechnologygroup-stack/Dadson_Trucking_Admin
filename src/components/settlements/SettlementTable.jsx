import { format } from "date-fns";
import { CheckCircle2, XCircle, AlertTriangle, ArrowRight, ExternalLink } from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";

const fmt = (n) => n != null ? `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—";

function CheckCell({ ok, label }) {
  return ok
    ? <span className="flex items-center gap-1 text-xs text-emerald-600"><CheckCircle2 className="w-3 h-3" />{label}</span>
    : <span className="flex items-center gap-1 text-xs text-red-500"><XCircle className="w-3 h-3" />{label}</span>;
}

function ReadinessBar({ load }) {
  const checks = [
    load.has_bol,
    load.has_pod,
    load.has_driver_signature,
    load.has_receiver_signature,
    ["delivered","pod_complete","closed"].includes(load.status),
  ];
  const done = checks.filter(Boolean).length;
  const pct  = Math.round((done / checks.length) * 100);

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden w-16">
        <div
          className={`h-full rounded-full transition-all ${pct === 100 ? "bg-emerald-500" : pct >= 60 ? "bg-amber-400" : "bg-red-400"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs font-bold tabular-nums ${pct === 100 ? "text-emerald-600" : pct >= 60 ? "text-amber-600" : "text-red-600"}`}>{pct}%</span>
    </div>
  );
}

export default function SettlementTable({ loads, settlements, mode, selectedLoadId, onSelectLoad, onAction }) {

  if (mode === "settlements" && settlements) {
    return (
      <div className="overflow-auto h-full">
        <table className="w-full min-w-[800px] text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="bg-slate-50 border-b border-slate-200">
              {["Driver","Period","Loads","Gross","Deductions","Net Pay","Status",""].map(h => (
                <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {settlements.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-16 text-sm text-slate-400">No settlement records found</td></tr>
            ) : settlements.map(s => (
              <tr key={s.id} className="bg-white border-b border-slate-100 hover:bg-slate-50/80">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0">
                      {s.driver_name?.charAt(0) || "?"}
                    </div>
                    <span className="font-medium text-slate-800">{s.driver_name || "—"}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">
                  {s.period_start && s.period_end
                    ? `${format(new Date(s.period_start), "MMM d")} – ${format(new Date(s.period_end), "MMM d, yyyy")}`
                    : "—"}
                </td>
                <td className="px-4 py-3 text-sm tabular-nums text-slate-700">{s.load_count ?? "—"}</td>
                <td className="px-4 py-3 text-sm tabular-nums text-slate-700">{fmt(s.gross_amount)}</td>
                <td className="px-4 py-3 text-sm tabular-nums text-red-600">{s.deductions ? `-${fmt(s.deductions)}` : "—"}</td>
                <td className="px-4 py-3 text-sm tabular-nums font-bold text-slate-900">{fmt(s.net_amount)}</td>
                <td className="px-4 py-3"><StatusBadge status={s.status || "pending"} /></td>
                <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                  {format(new Date(s.created_date), "MMM d, yyyy")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Readiness mode
  if (!loads) return null;

  return (
    <div className="overflow-auto h-full">
      <table className="w-full min-w-[1100px] text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 border-b border-slate-200">
            {["Load #", "Driver", "Delivery Status", "BOL", "POD", "Signatures", "Readiness", "Settlement", "Updated", "Actions"].map(h => (
              <th key={h} className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loads.length === 0 ? (
            <tr><td colSpan={10} className="text-center py-16 text-sm text-slate-400">No loads match your filters</td></tr>
          ) : loads.map(load => {
            const isSelected = selectedLoadId === load.id;
            const isReady    = load._ready;
            const hasIssues  = load._openIssues?.length > 0;

            return (
              <tr
                key={load.id}
                onClick={() => onSelectLoad(load)}
                className={`border-b border-slate-100 cursor-pointer transition-colors ${
                  isSelected   ? "bg-blue-50 border-l-2 border-l-blue-500" :
                  isReady      ? "bg-emerald-50/20 hover:bg-emerald-50/40" :
                  hasIssues    ? "bg-red-50/20 hover:bg-red-50/30" :
                  "bg-white hover:bg-slate-50/80"
                }`}
              >
                {/* Load # */}
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-slate-800">#{load.load_number}</span>
                    {hasIssues && <AlertTriangle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />}
                  </div>
                  {load.customer_name && <p className="text-xs text-slate-400 mt-0.5 truncate max-w-[100px]">{load.customer_name}</p>}
                </td>

                {/* Driver */}
                <td className="px-3 py-3">
                  {load.driver_name
                    ? <div className="flex items-center gap-1.5">
                        <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600 flex-shrink-0">
                          {load.driver_name.charAt(0)}
                        </div>
                        <span className="text-slate-700 text-sm truncate max-w-[100px]">{load.driver_name}</span>
                      </div>
                    : <span className="text-xs text-slate-400 italic">Unassigned</span>}
                </td>

                {/* Delivery status */}
                <td className="px-3 py-3"><StatusBadge status={load.status} /></td>

                {/* BOL */}
                <td className="px-3 py-3"><CheckCell ok={load.has_bol} label="BOL" /></td>

                {/* POD */}
                <td className="px-3 py-3"><CheckCell ok={load.has_pod} label="POD" /></td>

                {/* Signatures */}
                <td className="px-3 py-3">
                  <div className="space-y-0.5">
                    <CheckCell ok={load.has_driver_signature}   label="Driver" />
                    <CheckCell ok={load.has_receiver_signature} label="Receiver" />
                  </div>
                </td>

                {/* Readiness bar */}
                <td className="px-3 py-3">
                  {isReady
                    ? <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">Ready</span>
                    : <ReadinessBar load={load} />
                  }
                </td>

                {/* Settlement */}
                <td className="px-3 py-3">
                  {load._settlement
                    ? <StatusBadge status={load._settlement.status} />
                    : isReady
                      ? <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">Eligible</span>
                      : <span className="text-xs text-slate-400">—</span>
                  }
                </td>

                {/* Updated */}
                <td className="px-3 py-3 text-xs text-slate-400 whitespace-nowrap">
                  {load.updated_date ? format(new Date(load.updated_date), "MMM d, h:mm a") : "—"}
                </td>

                {/* Actions */}
                <td className="px-3 py-3" onClick={e => e.stopPropagation()}>
                  <div className="flex items-center gap-1">
                    {isReady && !load._settlement && (
                      <button
                        onClick={() => onAction("approve", load)}
                        className="text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 rounded transition-colors"
                      >
                        Approve
                      </button>
                    )}
                    {!isReady && (
                      <button
                        onClick={() => onAction("review", load)}
                        className="text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2 py-1 rounded transition-colors"
                      >
                        Review
                      </button>
                    )}
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 ml-1" />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}