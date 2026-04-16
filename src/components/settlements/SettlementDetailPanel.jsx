// src/components/settlements/SettlementDetailPanel.jsx
import { useNavigate } from "react-router-dom";
import { format, formatDistanceToNow } from "date-fns";
import {
  AlertTriangle,
  ExternalLink,
  FileText,
  Flag,
  RotateCcw,
  ThumbsUp,
  X,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import { PermissionButton } from "@/components/auth/PermissionGate";

const ISSUE_CATEGORY_LABELS = {
  missing_documents: "Missing Documents",
  delivery_dispute: "Delivery Dispute",
  late_delivery: "Late Delivery",
  damage_claim: "Damage Claim",
  driver_issue: "Driver Issue",
  customer_complaint: "Customer Complaint",
  other: "Other",
};

function CheckRow({ label, ok, detail }) {
  const bg = ok ? "bg-emerald-50 border-emerald-200" : "bg-orange-50 border-orange-200";
  const color = ok ? "text-emerald-700" : "text-orange-700";
  return (
    <div className={`flex items-center gap-3 px-3 py-2.5 border rounded-lg ${bg}`}>
      <div className={`w-2 h-2 rounded-full ${ok ? "bg-emerald-500" : "bg-orange-500"}`} />
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${color}`}>{label}</p>
        {detail ? <p className="text-xs text-slate-400 mt-0.5">{detail}</p> : null}
      </div>
      <span className={`text-xs font-bold ${color}`}>{ok ? "✓" : "✗"}</span>
    </div>
  );
}

export default function SettlementDetailPanel({ load, issues, settlement, onClose, onAction }) {
  const navigate = useNavigate();
  const isDelivered = ["delivered", "pod_complete", "closed"].includes(load.status);
  const allDocsReady = load.hasBol && load.hasPod && load.hasDriverSignature && load.hasReceiverSignature;
  const noOpenIssues = !issues.some((issue) => ["open", "in_progress"].includes(issue.status));
  const isReady = load._ready || (isDelivered && allDocsReady && noOpenIssues);

  const openIssues = issues.filter((issue) => ["open", "in_progress"].includes(issue.status));
  const closedIssues = issues.filter((issue) => ["resolved", "closed"].includes(issue.status));

  function fmt(value) {
    return value != null ? `$${Number(value).toLocaleString("en-US", { minimumFractionDigits: 2 })}` : "—";
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 flex-shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-slate-900 text-sm">#{load.loadNumber}</span>
            <StatusBadge status={load.status} showDot={false} />
            {isReady ? (
              <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                Settlement Ready
              </span>
            ) : null}
          </div>
          {load.driverName ? <p className="text-xs text-slate-400 mt-0.5">{load.driverName}</p> : null}
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
          <X className="w-4 h-4 text-slate-500" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-5">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Delivery Summary</p>
            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 space-y-1.5 text-sm">
              <MetaRow
                label="Route"
                value={`${[load.originCity, load.originState].filter(Boolean).join(", ")} → ${[load.destinationCity, load.destinationState].filter(Boolean).join(", ")}`}
              />
              {load.customerName ? <MetaRow label="Customer" value={load.customerName} /> : null}
              {load.pickupDate ? <MetaRow label="Pickup" value={format(new Date(load.pickupDate), "MMM d, yyyy")} /> : null}
              {load.deliveryDate ? <MetaRow label="Delivery" value={format(new Date(load.deliveryDate), "MMM d, yyyy")} /> : null}
              {load.miles ? <MetaRow label="Miles" value={`${load.miles.toLocaleString()} mi`} /> : null}
              {load.rate ? <MetaRow label="Rate" value={fmt(load.rate)} /> : null}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Settlement Checklist</p>
            <div className="space-y-1.5">
              <CheckRow label="Delivery Confirmed" ok={isDelivered} detail={isDelivered ? `Status: ${load.status}` : "Load not yet delivered"} />
              <CheckRow label="Bill of Lading (BOL)" ok={!!load.hasBol} detail={!load.hasBol ? "Upload required" : undefined} />
              <CheckRow label="Proof of Delivery (POD)" ok={!!load.hasPod} detail={!load.hasPod ? "Upload required" : undefined} />
              <CheckRow label="Driver Signature" ok={!!load.hasDriverSignature} detail={!load.hasDriverSignature ? "Signature required" : undefined} />
              <CheckRow label="Receiver Signature" ok={!!load.hasReceiverSignature} detail={!load.hasReceiverSignature ? "Signature required" : undefined} />
              <CheckRow label="No Open Issues" ok={noOpenIssues} detail={!noOpenIssues ? `${openIssues.length} issue(s) unresolved` : undefined} />
            </div>
          </div>

          {settlement ? (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Settlement Record</p>
              <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 space-y-1.5 text-sm">
                <MetaRow label="Status" value={<StatusBadge status={settlement.status} showDot={false} />} />
                <MetaRow label="Driver" value={settlement.driverName} />
                <MetaRow label="Gross" value={fmt(settlement.grossAmount)} />
                {settlement.deductions > 0 ? <MetaRow label="Deductions" value={`-${fmt(settlement.deductions)}`} /> : null}
                <MetaRow label="Net Pay" value={<span className="font-bold text-slate-900">{fmt(settlement.netAmount)}</span>} />
              </div>
            </div>
          ) : null}

          {issues.length > 0 ? (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Exception History ({issues.length})</p>
              <div className="space-y-2">
                {[...openIssues, ...closedIssues].map((issue) => (
                  <div
                    key={issue.id}
                    className={`border rounded-lg p-3 text-sm ${
                      ["open", "in_progress"].includes(issue.status)
                        ? "border-red-200 bg-red-50/30"
                        : "border-slate-200 bg-slate-50 opacity-60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-slate-800 text-xs">{ISSUE_CATEGORY_LABELS[issue.category] || issue.category}</p>
                      <StatusBadge status={issue.priority} showDot={false} />
                    </div>
                    {issue.description ? <p className="text-xs text-slate-600 mt-1">{issue.description}</p> : null}
                    <p className="text-xs text-slate-400 mt-1">{formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {!isReady && load._blockReasons?.length > 0 ? (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
              <p className="text-xs font-bold text-orange-700 mb-1.5 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                Blocked: Settlement Not Ready
              </p>
              <ul className="space-y-1">
                {load._blockReasons.map((reason, index) => (
                  <li key={index} className="text-xs text-orange-700 flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-orange-500 flex-shrink-0" />
                    {reason}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      <div className="px-4 py-3 border-t border-slate-100 flex-shrink-0 space-y-2">
        <div className="flex gap-2">
          {isReady && !settlement ? (
            <PermissionButton
              permission="approve_settlements"
              onClick={() => onAction("approve", load)}
              className="flex-1 flex items-center justify-center gap-1.5 h-9 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-md transition-colors"
            >
              <ThumbsUp className="w-4 h-4" />
              Approve for Settlement
            </PermissionButton>
          ) : null}

          <button
            onClick={() => navigate(`/Loads/${load.id}`)}
            className="flex items-center justify-center gap-1.5 h-9 px-4 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium rounded-md transition-colors border border-blue-200"
          >
            <ExternalLink className="w-4 h-4" />
            Load Detail
          </button>
        </div>

        <div className="flex gap-2">
          <PermissionButton
            permission="edit_load"
            onClick={() => onAction("review", load)}
            className="flex-1 flex items-center justify-center gap-1.5 h-8 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-medium rounded-md transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Send to Review
          </PermissionButton>
          <PermissionButton
            permission="resolve_issues"
            onClick={() => onAction("flag", load)}
            className="flex-1 flex items-center justify-center gap-1.5 h-8 border border-slate-200 bg-white hover:bg-red-50 text-slate-600 hover:text-red-600 text-xs font-medium rounded-md transition-colors"
          >
            <Flag className="w-3.5 h-3.5" />
            Flag Manual
          </PermissionButton>
          <button
            onClick={() => navigate("/Documents")}
            className="flex-1 flex items-center justify-center gap-1.5 h-8 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-medium rounded-md transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Review Docs
          </button>
        </div>
      </div>
    </div>
  );
}

function MetaRow({ label, value }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-slate-400 font-medium text-xs w-20 flex-shrink-0">{label}</span>
      <span className="text-slate-700 font-medium text-xs flex-1">{value}</span>
    </div>
  );
}
