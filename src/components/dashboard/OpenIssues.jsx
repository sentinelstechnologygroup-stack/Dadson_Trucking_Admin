import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import StatusBadge from "@/components/admin/StatusBadge";
import { formatDistanceToNow } from "date-fns";

const CATEGORY_LABELS = {
  missing_documents: "Missing Documents",
  delivery_dispute:  "Delivery Dispute",
  late_delivery:     "Late Delivery",
  damage_claim:      "Damage Claim",
  driver_issue:      "Driver Issue",
  customer_complaint:"Customer Complaint",
  other:             "Other",
};

export default function OpenIssues({ issues = [] }) {
  const navigate = useNavigate();
  const open = issues
    .filter(i => i.status === "open" || i.status === "in_progress")
    .sort((a, b) => {
      const pri = { critical: 0, high: 1, medium: 2, low: 3 };
      return (pri[a.priority] ?? 2) - (pri[b.priority] ?? 2);
    });

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500" />
          <h2 className="text-sm font-semibold text-slate-900">Open Issues</h2>
          {open.length > 0 && (
            <span className="text-xs font-bold text-white bg-red-500 rounded-full px-1.5 py-0.5 leading-none">{open.length}</span>
          )}
        </div>
        <button onClick={() => navigate("/Issues")} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium cursor-pointer">
          All Issues <ArrowRight className="w-3 h-3" />
        </button>
      </div>
      <div>
        {open.length === 0 ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-600">No open issues</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {open.slice(0, 5).map(issue => (
              <li key={issue.id} className="flex items-start gap-3 px-5 py-3 hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => navigate("/Issues")}>
                <div className="pt-0.5 flex-shrink-0">
                  <StatusBadge status={issue.priority} showDot={false} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">
                    {CATEGORY_LABELS[issue.category] || issue.category}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{issue.description || "No description"}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {issue.load_number && (
                      <span className="text-xs font-mono text-blue-600">#{issue.load_number}</span>
                    )}
                    {issue.driver_name && (
                      <span className="text-xs text-slate-400">{issue.driver_name}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <StatusBadge status={issue.status} showDot={false} />
                  <span className="text-xs text-slate-400">
                    {issue.created_date ? formatDistanceToNow(new Date(issue.created_date), { addSuffix: true }) : "—"}
                  </span>
                </div>
              </li>
            ))}
            {open.length > 5 && (
              <li className="px-5 py-2.5">
                <button onClick={() => navigate("/Issues")} className="text-xs text-blue-600 hover:text-blue-800 font-medium cursor-pointer">
                  View {open.length - 5} more issues →
                </button>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}