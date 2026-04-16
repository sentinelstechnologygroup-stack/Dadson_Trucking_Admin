import { useState } from "react";
import { X, ExternalLink, CheckCircle2, Zap, RotateCcw, Flag, MessageSquare, FileText, ArrowUpCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format, formatDistanceToNow } from "date-fns";
import StatusBadge from "@/components/admin/StatusBadge";

const CATEGORY_LABELS = {
  missing_documents:  "Missing Documents",
  delivery_dispute:   "Delivery Dispute",
  late_delivery:      "Late Delivery",
  damage_claim:       "Damage Claim",
  driver_issue:       "Driver Issue",
  customer_complaint: "Customer Complaint",
  other:              "Other",
};

const PRIORITY_CONFIG = {
  critical: { color: "text-red-700",    bg: "bg-red-100",    border: "border-red-300" },
  high:     { color: "text-orange-700", bg: "bg-orange-100", border: "border-orange-300" },
  medium:   { color: "text-amber-700",  bg: "bg-amber-100",  border: "border-amber-300" },
  low:      { color: "text-slate-600",  bg: "bg-slate-100",  border: "border-slate-300" },
};

export default function IssueDetailPanel({ issue, load, onClose, onAction }) {
  const navigate = useNavigate();
  const [notes, setNotes]         = useState(issue.resolution_notes || "");
  const [showNotes, setShowNotes] = useState(false);
  const [saving, setSaving]       = useState(false);

  const isOpen     = ["open","in_progress"].includes(issue.status);
  const isResolved = ["resolved","closed"].includes(issue.status);
  const pConf      = PRIORITY_CONFIG[issue.priority] || PRIORITY_CONFIG.medium;

  const doAction = async (action, payload) => {
    setSaving(true);
    await onAction(action, issue, payload);
    setSaving(false);
  };

  const handleResolve = async () => {
    await doAction("resolve", { notes });
  };

  const handleSaveNotes = async () => {
    await doAction("notes", { notes });
    setShowNotes(false);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`px-4 py-3 border-b border-slate-200 flex-shrink-0 ${issue.priority === "critical" ? "bg-red-50" : "bg-white"}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              {issue.priority === "critical" && <Zap className="w-4 h-4 text-red-600 flex-shrink-0" />}
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${pConf.bg} ${pConf.color} ${pConf.border}`}>
                {(issue.priority || "medium").toUpperCase()}
              </span>
              <StatusBadge status={issue.status || "open"} showDot={false} />
              {issue.issue_number && <span className="text-xs font-mono text-slate-400">#{issue.issue_number}</span>}
            </div>
            <p className="text-sm font-bold text-slate-900 mt-1.5">
              {CATEGORY_LABELS[issue.category] || issue.category}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Opened {formatDistanceToNow(new Date(issue.created_date), { addSuffix: true })}
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-5">

          {/* Description */}
          {issue.description && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description</p>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <p className="text-sm text-slate-700 leading-relaxed">{issue.description}</p>
              </div>
            </div>
          )}

          {/* Related load */}
          {(issue.load_number || load) && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Related Load</p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono font-bold text-blue-800">#{issue.load_number || load?.load_number}</p>
                    {load && (
                      <>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {[load.origin_city, load.origin_state].filter(Boolean).join(", ")} → {[load.destination_city, load.destination_state].filter(Boolean).join(", ")}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <StatusBadge status={load.status} showDot={false} />
                          {load.customer_name && <span className="text-xs text-slate-500">{load.customer_name}</span>}
                        </div>
                      </>
                    )}
                  </div>
                  {(issue.load_id || load?.id) && (
                    <button
                      onClick={() => navigate(`/Loads/${issue.load_id || load.id}`)}
                      className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-lg transition-colors"
                      title="Open load"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Driver */}
          {issue.driver_name && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Driver</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-sm font-bold text-slate-600 flex-shrink-0">
                  {issue.driver_name.charAt(0)}
                </div>
                <span className="text-sm font-medium text-slate-800">{issue.driver_name}</span>
              </div>
            </div>
          )}

          {/* Timeline */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Timeline</p>
            <div className="space-y-2">
              <TimelineItem
                icon={<span className="w-2 h-2 rounded-full bg-red-500" />}
                label="Issue opened"
                time={format(new Date(issue.created_date), "MMM d, yyyy h:mm a")}
              />
              {issue.status === "in_progress" && (
                <TimelineItem
                  icon={<span className="w-2 h-2 rounded-full bg-blue-500" />}
                  label="Moved to In Progress"
                  time={format(new Date(issue.updated_date), "MMM d, yyyy h:mm a")}
                />
              )}
              {isResolved && (
                <TimelineItem
                  icon={<span className="w-2 h-2 rounded-full bg-emerald-500" />}
                  label={`Issue ${issue.status}`}
                  time={format(new Date(issue.updated_date), "MMM d, yyyy h:mm a")}
                />
              )}
            </div>
          </div>

          {/* Resolution notes */}
          {(issue.resolution_notes || isOpen) && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Notes</p>
                {isOpen && !showNotes && (
                  <button onClick={() => setShowNotes(true)} className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" /> {notes ? "Edit" : "Add note"}
                  </button>
                )}
              </div>
              {issue.resolution_notes && !showNotes && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <p className="text-sm text-slate-700">{issue.resolution_notes}</p>
                </div>
              )}
              {showNotes && (
                <div className="space-y-2">
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Add resolution notes, steps taken, or context…"
                    rows={3}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-blue-400 resize-none text-slate-700"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveNotes}
                      disabled={saving}
                      className="h-7 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition-colors disabled:opacity-50"
                    >
                      Save
                    </button>
                    <button onClick={() => setShowNotes(false)} className="h-7 px-3 border border-slate-200 text-slate-600 text-xs rounded hover:bg-slate-50 transition-colors">
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Resolved by */}
          {issue.resolved_by && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Resolved By</p>
              <p className="text-sm text-slate-700">{issue.resolved_by}</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer actions */}
      <div className="px-4 py-3 border-t border-slate-100 flex-shrink-0 space-y-2">
        {isOpen && (
          <div className="flex gap-2">
            {issue.status === "open" && (
              <button
                onClick={() => doAction("progress", {})}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-1.5 h-9 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-md transition-colors"
              >
                <ArrowUpCircle className="w-4 h-4" /> Start Working
              </button>
            )}
            <button
              onClick={handleResolve}
              disabled={saving}
              className="flex-1 flex items-center justify-center gap-1.5 h-9 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold rounded-md transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" /> Resolve
            </button>
          </div>
        )}
        <div className="flex gap-2">
          {isOpen && (
            <button
              onClick={() => doAction("escalate", {})}
              disabled={saving || issue.priority === "critical"}
              className="flex-1 flex items-center justify-center gap-1 h-8 border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold rounded-md transition-colors disabled:opacity-40"
            >
              <Zap className="w-3.5 h-3.5" /> Escalate
            </button>
          )}
          {issue.load_id && (
            <button
              onClick={() => navigate(`/Loads/${issue.load_id}`)}
              className="flex-1 flex items-center justify-center gap-1 h-8 border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium rounded-md transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Load Detail
            </button>
          )}
          <button
            onClick={() => navigate("/Documents")}
            className="flex-1 flex items-center justify-center gap-1 h-8 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-medium rounded-md transition-colors"
          >
            <FileText className="w-3.5 h-3.5" /> Docs
          </button>
          {isOpen && (
            <button
              onClick={() => doAction("close", {})}
              disabled={saving}
              className="flex items-center justify-center gap-1 h-8 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 text-xs font-medium rounded-md transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function TimelineItem({ icon, label, time }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex items-center justify-center w-5 h-5 mt-0.5 flex-shrink-0">{icon}</div>
      <div>
        <p className="text-sm text-slate-700 font-medium">{label}</p>
        <p className="text-xs text-slate-400">{time}</p>
      </div>
    </div>
  );
}