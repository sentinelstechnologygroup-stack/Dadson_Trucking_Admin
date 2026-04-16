import { formatDistanceToNow, format } from "date-fns";
import StatusBadge from "@/components/admin/StatusBadge";
import { ArrowRight, Zap } from "lucide-react";

const CATEGORY_LABELS = {
  missing_documents:  "Missing Documents",
  delivery_dispute:   "Delivery Dispute",
  late_delivery:      "Late Delivery",
  damage_claim:       "Damage Claim",
  driver_issue:       "Driver Issue",
  customer_complaint: "Customer Complaint",
  other:              "Other",
};

const CATEGORY_COLORS = {
  missing_documents:  "text-orange-700 bg-orange-50 border-orange-200",
  delivery_dispute:   "text-red-700 bg-red-50 border-red-200",
  late_delivery:      "text-amber-700 bg-amber-50 border-amber-200",
  damage_claim:       "text-red-800 bg-red-100 border-red-300",
  driver_issue:       "text-blue-700 bg-blue-50 border-blue-200",
  customer_complaint: "text-violet-700 bg-violet-50 border-violet-200",
  other:              "text-slate-600 bg-slate-100 border-slate-200",
};

function AgeIndicator({ ageHours }) {
  if (ageHours > 168) return <span className="text-xs font-bold text-red-600">7d+</span>;
  if (ageHours > 48)  return <span className="text-xs font-bold text-orange-500">2–7d</span>;
  if (ageHours > 24)  return <span className="text-xs font-semibold text-amber-500">24–48h</span>;
  return <span className="text-xs text-slate-400">&lt;24h</span>;
}

export default function IssueQueue({ issues, selectedIssueId, onSelect, onAction }) {
  return (
    <div className="overflow-auto h-full">
      <table className="w-full min-w-[900px] text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 border-b border-slate-200">
            {["Priority", "Category", "Description", "Load / Driver", "Status", "Age", "Opened", "Actions"].map(h => (
              <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {issues.map(issue => {
            const isCritical = issue.priority === "critical";
            const isSelected = selectedIssueId === issue.id;
            const isOpen     = ["open","in_progress"].includes(issue.status);
            const catClass   = CATEGORY_COLORS[issue.category] || CATEGORY_COLORS.other;

            return (
              <tr
                key={issue.id}
                onClick={() => onSelect(issue)}
                className={`border-b border-slate-100 cursor-pointer transition-colors ${
                  isSelected   ? "bg-red-50 border-l-2 border-l-red-500" :
                  isCritical && isOpen ? "bg-red-50/40 hover:bg-red-50/70" :
                  isOpen       ? "bg-white hover:bg-slate-50/80" :
                  "bg-slate-50/50 hover:bg-slate-50"
                }`}
              >
                {/* Priority */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    {isCritical && <Zap className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />}
                    <StatusBadge status={issue.priority || "medium"} showDot={!isCritical} />
                  </div>
                </td>

                {/* Category */}
                <td className="px-4 py-3">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${catClass}`}>
                    {CATEGORY_LABELS[issue.category] || issue.category}
                  </span>
                </td>

                {/* Description */}
                <td className="px-4 py-3 max-w-[200px]">
                  <p className="text-sm text-slate-700 truncate">{issue.description || "—"}</p>
                  {issue.issue_number && <p className="text-xs text-slate-400 font-mono mt-0.5">#{issue.issue_number}</p>}
                </td>

                {/* Load / Driver */}
                <td className="px-4 py-3">
                  {issue.load_number && (
                    <p className="text-sm font-mono font-bold text-blue-700">#{issue.load_number}</p>
                  )}
                  {issue.driver_name && (
                    <p className="text-xs text-slate-500 mt-0.5">{issue.driver_name}</p>
                  )}
                  {!issue.load_number && !issue.driver_name && <span className="text-slate-400">—</span>}
                </td>

                {/* Status */}
                <td className="px-4 py-3">
                  <StatusBadge status={issue.status || "open"} />
                </td>

                {/* Age */}
                <td className="px-4 py-3">
                  <AgeIndicator ageHours={issue._ageHours} />
                </td>

                {/* Opened */}
                <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                  {format(new Date(issue.created_date), "MMM d, h:mm a")}
                </td>

                {/* Actions */}
                <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                  <div className="flex items-center gap-1">
                    {issue.status === "open" && (
                      <button
                        onClick={() => onAction("progress", issue)}
                        className="h-6 px-2 text-xs font-medium bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded transition-colors"
                      >
                        Start
                      </button>
                    )}
                    {["open","in_progress"].includes(issue.status) && (
                      <button
                        onClick={() => onAction("resolve", issue, {})}
                        className="h-6 px-2 text-xs font-medium bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded transition-colors"
                      >
                        Resolve
                      </button>
                    )}
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 ml-0.5" />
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