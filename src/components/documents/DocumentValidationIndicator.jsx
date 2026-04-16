import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { getValidationStatusColor, getDocumentIssueLabel } from "./documentValidationUtils";

export default function DocumentValidationIndicator({ document, showIssues = true }) {
  if (!document) return null;

  const color = getValidationStatusColor(document.validation_status || "pending");
  const hasIssues = document.validation_issues && document.validation_issues.length > 0;

  return (
    <div className="space-y-2">
      {/* Status badge */}
      <div className="flex items-center gap-2">
        <div className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 ${color.bg} ${color.text}`}>
          {document.validation_status === "valid" && <CheckCircle2 className="w-3.5 h-3.5" />}
          {document.validation_status === "flagged" && <AlertCircle className="w-3.5 h-3.5" />}
          {document.validation_status === "invalid" && <AlertCircle className="w-3.5 h-3.5" />}
          {document.validation_status === "pending" && <Clock className="w-3.5 h-3.5" />}
          <span className="capitalize">{document.validation_status || "pending"}</span>
        </div>
        {document.quality_score !== undefined && (
          <span className="text-xs text-slate-500">Quality: {document.quality_score}%</span>
        )}
      </div>

      {/* Issues list */}
      {showIssues && hasIssues && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
          <p className="text-xs font-semibold text-slate-600">Validation Issues:</p>
          <ul className="space-y-1">
            {document.validation_issues.map((issue, i) => (
              <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">•</span>
                <span>{getDocumentIssueLabel(issue)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Approval info */}
      {document.status === "approved" && document.approval_timestamp && (
        <p className="text-xs text-emerald-600">
          ✓ Approved {new Date(document.approval_timestamp).toLocaleDateString()}
        </p>
      )}
    </div>
  );
}