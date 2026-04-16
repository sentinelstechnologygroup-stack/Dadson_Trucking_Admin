import { Check, X, Clock } from "lucide-react";
import DocumentReadinessChecklist from "@/components/documents/DocumentReadinessChecklist";

export function getReadinessChecks(load) {
  return {
    delivery_completed: {
      label: "Delivery Completed",
      done: ["delivered", "pod_complete", "closed"].includes(load.status),
      blocked: false,
    },
    bol_uploaded: {
      label: "BOL Uploaded",
      done: load.has_bol || false,
      blocked: ["delivered", "pod_complete"].includes(load.status) && !load.has_bol,
    },
    driver_signature: {
      label: "Driver Signature Captured",
      done: load.has_driver_signature || false,
      blocked: ["delivered", "pod_complete"].includes(load.status) && !load.has_driver_signature,
    },
    receiver_signature: {
      label: "Receiver Signature Captured",
      done: load.has_receiver_signature || false,
      blocked: ["delivered", "pod_complete"].includes(load.status) && !load.has_receiver_signature,
    },
    docs_reviewed: {
      label: "Documents Reviewed & Approved",
      done: load.status === "pod_complete",
      blocked: false,
    },
  };
}

export function getReadinessStatus(load) {
  const checks = getReadinessChecks(load);
  const allDone = Object.values(checks).every(c => c.done);
  const anyBlocked = Object.values(checks).some(c => c.blocked);

  if (anyBlocked) return "blocked";
  if (allDone) return "ready";
  return "pending";
}

export default function SettlementReadinessChecklist({ load, documents = [], compact = false }) {
  const checks = getReadinessChecks(load);
  const status = getReadinessStatus(load);

  const completed = Object.values(checks).filter(c => c.done).length;
  const total = Object.keys(checks).length;

  if (compact) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Settlement Readiness</span>
          <span className={`text-xs font-bold px-2 py-0.5 rounded ${
            status === "ready" ? "text-emerald-700 bg-emerald-50" :
            status === "blocked" ? "text-red-700 bg-red-50" :
            "text-amber-700 bg-amber-50"
          }`}>
            {status === "ready" ? "Ready" : status === "blocked" ? "Blocked" : "Pending"}
          </span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
          <div
            className={`h-full transition-all ${
              status === "ready" ? "bg-emerald-500" :
              status === "blocked" ? "bg-red-500" :
              "bg-amber-500"
            }`}
            style={{ width: `${(completed / total) * 100}%` }}
          />
        </div>
        <div className="text-xs text-slate-500 mt-1">
          {completed} of {total} requirements met
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
        <h3 className="text-sm font-bold text-slate-800">Settlement Readiness</h3>
        <div className="text-xs font-bold text-slate-500">
          {completed} of {total} complete
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-4 pt-3">
        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full transition-all ${
              status === "ready" ? "bg-emerald-500" :
              status === "blocked" ? "bg-red-500" :
              "bg-amber-500"
            }`}
            style={{ width: `${(completed / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Document Readiness Checklist */}
      <div className="border-b border-slate-100">
        <DocumentReadinessChecklist load={load} documents={documents} />
      </div>

      {/* Checklist */}
      <ul className="divide-y divide-slate-100">
        {Object.entries(checks).map(([key, check]) => (
          <li key={key} className="px-4 py-3 flex items-start gap-3">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
              check.done ? "bg-emerald-100" :
              check.blocked ? "bg-red-100" :
              "bg-slate-100"
            }`}>
              {check.done && <Check className="w-3 h-3 text-emerald-600" />}
              {!check.done && check.blocked && <X className="w-3 h-3 text-red-600" />}
              {!check.done && !check.blocked && <Clock className="w-3 h-3 text-slate-400" />}
            </div>
            <div className="flex-1">
              <p className={`text-sm font-medium ${
                check.done ? "text-slate-800" :
                check.blocked ? "text-red-700" :
                "text-slate-600"
              }`}>
                {check.label}
              </p>
              {check.blocked && (
                <p className="text-xs text-red-600 mt-0.5">Blocking settlement</p>
              )}
            </div>
          </li>
        ))}
      </ul>

      {/* Status footer */}
      {status === "ready" && (
        <div className="px-4 py-2 bg-emerald-50 border-t border-emerald-200 text-xs text-emerald-700 font-medium">
          ✓ All requirements met — ready for settlement
        </div>
      )}
      {status === "blocked" && (
        <div className="px-4 py-2 bg-red-50 border-t border-red-200 text-xs text-red-700 font-medium">
          ⚠️ Settlement blocked — complete missing items above
        </div>
      )}
      {status === "pending" && (
        <div className="px-4 py-2 bg-amber-50 border-t border-amber-200 text-xs text-amber-700 font-medium">
          🔄 Waiting for missing documents
        </div>
      )}
    </div>
  );
}