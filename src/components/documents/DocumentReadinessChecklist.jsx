import { CheckCircle2, Circle, AlertCircle } from "lucide-react";
import { checkDocumentReadiness } from "./documentValidationUtils";

const CHECKLIST_LABELS = {
  bol: "Bill of Lading",
  driver_signature: "Driver Signature",
  receiver_signature: "Receiver Signature",
  pod: "Proof of Delivery",
};

export default function DocumentReadinessChecklist({ load, documents = [] }) {
  const readiness = checkDocumentReadiness(load, documents);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-slate-800">Document Readiness</h3>
        {readiness.is_ready && (
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
            ✓ Ready for Settlement
          </span>
        )}
      </div>

      <div className="space-y-2">
        {Object.entries(readiness.checklist).map(([key, item]) => (
          <div key={key} className="flex items-center gap-3 p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="flex-shrink-0">
              {item.present ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : item.required ? (
                <AlertCircle className="w-5 h-5 text-amber-500" />
              ) : (
                <Circle className="w-5 h-5 text-slate-300" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${item.present ? "text-slate-900" : "text-slate-600"}`}>
                {CHECKLIST_LABELS[key] || key}
              </p>
              <p className={`text-xs ${item.present ? "text-emerald-600" : "text-amber-600"}`}>
                {item.present ? "Approved" : "Missing"}
              </p>
            </div>
          </div>
        ))}
      </div>

      {!readiness.is_ready && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
          <p className="font-semibold mb-1">Missing: {readiness.missing_items.join(", ")}</p>
          <p>Cannot settle load until all required documents are approved.</p>
        </div>
      )}
    </div>
  );
}