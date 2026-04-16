import { DollarSign, CheckCircle2, XCircle, Clock, AlertTriangle, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import StatusBadge from "@/components/admin/StatusBadge";

export default function SettlementBlock({ load, settlement, onUpdateLoad }) {
  const navigate = useNavigate();

  const paperworkComplete =
    load.has_bol &&
    load.has_pod &&
    load.has_driver_signature &&
    load.has_receiver_signature;

  const deliveryComplete = ["delivered","pod_complete","closed"].includes(load.status);
  const hasOpenIssues    = (load.issue_count || 0) > 0;
  const readyForSettlement = paperworkComplete && deliveryComplete && !hasOpenIssues;

  const checks = [
    { label: "Delivery Completed",    ok: deliveryComplete,    fail: "Load must reach delivered status" },
    { label: "BOL on File",           ok: load.has_bol,         fail: "BOL required" },
    { label: "POD on File",           ok: load.has_pod,         fail: "POD required" },
    { label: "Driver Signature",      ok: load.has_driver_signature,   fail: "Driver signature required" },
    { label: "Receiver Signature",    ok: load.has_receiver_signature, fail: "Receiver signature required" },
    { label: "No Open Issues",        ok: !hasOpenIssues,      fail: `${load.issue_count} issue(s) must be resolved` },
  ];

  return (
    <div className={`bg-white border rounded-lg overflow-hidden ${readyForSettlement ? "border-emerald-300" : "border-slate-200"}`}>
      {readyForSettlement && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-5 py-2.5 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span className="text-sm font-semibold text-emerald-700">This load is ready for settlement</span>
        </div>
      )}

      <div className="px-6 py-5">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-slate-400" />
            <h2 className="text-base font-semibold text-slate-900">Settlement Readiness &amp; Pay</h2>
          </div>
          {settlement && (
            <button
              onClick={() => navigate("/Settlements")}
              className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
            >
              View Settlement <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Checklist */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Settlement Checklist</p>
            <div className="space-y-2.5">
              {checks.map(({ label, ok, fail }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${ok ? "bg-emerald-100" : "bg-slate-100"}`}>
                    {ok
                      ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      : <XCircle className="w-3.5 h-3.5 text-slate-400" />}
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${ok ? "text-slate-800" : "text-slate-500"}`}>{label}</p>
                    {!ok && <p className="text-xs text-red-500">{fail}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pay info */}
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Pay Information</p>
              <div className="space-y-3">
                <PayRow label="Load Rate"    value={load.rate ? `$${Number(load.rate).toLocaleString("en-US", { minimumFractionDigits: 2 })}` : "—"} large />
                <PayRow label="Miles"        value={load.miles ? `${load.miles.toLocaleString()} mi` : "—"} />
                <PayRow label="Driver"       value={load.driver_name || "Unassigned"} />
                {settlement && (
                  <>
                    <div className="border-t border-slate-100 pt-2">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-xs font-semibold text-slate-500">Settlement Status</p>
                        <StatusBadge status={settlement.status} showDot={false} />
                      </div>
                      <PayRow label="Gross"      value={settlement.gross_amount ? `$${settlement.gross_amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}` : "—"} />
                      <PayRow label="Deductions" value={settlement.deductions  ? `$${settlement.deductions.toLocaleString("en-US", { minimumFractionDigits: 2 })}`  : "—"} />
                      <PayRow label="Net Pay"    value={settlement.net_amount  ? `$${settlement.net_amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}`   : "—"} large />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 pt-2">
              {readyForSettlement && !settlement && (
                <button
                  onClick={() => navigate("/Settlements")}
                  className="flex items-center justify-center gap-2 h-9 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-md transition-colors"
                >
                  <DollarSign className="w-4 h-4" />
                  Approve for Settlement
                </button>
              )}
              {!readyForSettlement && (
                <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700 font-medium">
                    Complete all checklist items before approving for settlement
                  </p>
                </div>
              )}
              {settlement?.status === "pending" && (
                <button
                  onClick={() => navigate("/Settlements")}
                  className="flex items-center justify-center gap-2 h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-md transition-colors"
                >
                  <Clock className="w-4 h-4" />
                  View Pending Settlement
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PayRow({ label, value, large }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-xs text-slate-500">{label}</span>
      <span className={`font-semibold ${large ? "text-base text-slate-900" : "text-sm text-slate-700"}`}>{value}</span>
    </div>
  );
}