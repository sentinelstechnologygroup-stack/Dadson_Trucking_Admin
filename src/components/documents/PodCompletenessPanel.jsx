import { CheckCircle2, XCircle, AlertCircle, ExternalLink, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import StatusBadge from "@/components/admin/StatusBadge";

const ACTIVE_STATUSES = ["assigned","at_pickup","in_transit","at_delivery","delivered","awaiting_docs","needs_review","pod_complete"];

function CheckItem({ label, ok, warn }) {
  const Icon = ok ? CheckCircle2 : warn ? AlertCircle : XCircle;
  const color = ok ? "text-emerald-500" : warn ? "text-amber-500" : "text-red-500";
  return (
    <div className={`flex items-center gap-1.5 text-xs font-medium ${color}`}>
      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
      {label}
    </div>
  );
}

function LoadPodRow({ load }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const hasBol     = !!load.has_bol;
  const hasPod     = !!load.has_pod;
  const hasDriverSig  = !!load.has_driver_signature;
  const hasRecvSig = !!load.has_receiver_signature;
  const isDelivered = ["delivered","pod_complete","closed"].includes(load.status);
  const allComplete = hasBol && hasPod && hasDriverSig && hasRecvSig;
  const readyForSettlement = allComplete && isDelivered;

  const missingCount = [hasBol, hasPod, hasDriverSig, hasRecvSig].filter(v => !v).length;

  return (
    <div className={`border rounded-lg overflow-hidden transition-colors ${
      allComplete ? "border-emerald-200 bg-emerald-50/30" :
      missingCount > 2 ? "border-red-200 bg-red-50/20" :
      "border-amber-200 bg-amber-50/20"
    }`}>
      {/* Row header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <button onClick={() => setOpen(v => !v)} className="flex-shrink-0 text-slate-400 hover:text-slate-600">
          {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-slate-800 text-sm">#{load.load_number}</span>
            <StatusBadge status={load.status} showDot={false} />
          </div>
          <p className="text-xs text-slate-500 truncate mt-0.5">
            {[load.origin_city, load.origin_state].filter(Boolean).join(", ")} → {[load.destination_city, load.destination_state].filter(Boolean).join(", ")}
            {load.driver_name && ` · ${load.driver_name}`}
          </p>
        </div>

        {/* Summary chips */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {allComplete ? (
            <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">Complete</span>
          ) : (
            <span className="text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">{missingCount} missing</span>
          )}
          {readyForSettlement && (
            <span className="text-xs font-bold text-violet-600 bg-violet-100 px-2 py-0.5 rounded-full">Ready</span>
          )}
        </div>

        <button
          onClick={() => navigate(`/Loads/${load.id}`)}
          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex-shrink-0"
          title="View load"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Expandable detail */}
      {open && (
        <div className="px-4 pb-3 pt-0 border-t border-slate-100 bg-white/60">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
            <CheckItem label="Bill of Lading (BOL)"       ok={hasBol}         />
            <CheckItem label="Proof of Delivery (POD)"    ok={hasPod}         />
            <CheckItem label="Driver Signature"           ok={hasDriverSig}   />
            <CheckItem label="Receiver Signature"         ok={hasRecvSig}     />
            <CheckItem label="Delivery Confirmed"         ok={isDelivered}    warn={!isDelivered && load.status !== "draft"} />
            <CheckItem label="Settlement Ready"           ok={readyForSettlement} warn={allComplete && !isDelivered} />
          </div>
          {load.customer_name && (
            <p className="text-xs text-slate-400 mt-2">Customer: <span className="text-slate-600 font-medium">{load.customer_name}</span></p>
          )}
        </div>
      )}
    </div>
  );
}

export default function PodCompletenessPanel({ loads, docs }) {
  const [filter, setFilter] = useState("incomplete");

  const activeLoads = loads.filter(l => ACTIVE_STATUSES.includes(l.status));

  const filtered = activeLoads.filter(l => {
    const allDone = l.has_bol && l.has_pod && l.has_driver_signature && l.has_receiver_signature;
    if (filter === "incomplete") return !allDone;
    if (filter === "complete")   return allDone;
    if (filter === "ready")      return allDone && ["delivered","pod_complete","closed"].includes(l.status);
    return true;
  });

  const incompleteCount = activeLoads.filter(l => !(l.has_bol && l.has_pod && l.has_driver_signature && l.has_receiver_signature)).length;
  const completeCount   = activeLoads.filter(l => l.has_bol && l.has_pod && l.has_driver_signature && l.has_receiver_signature).length;
  const readyCount      = activeLoads.filter(l => l.has_bol && l.has_pod && l.has_driver_signature && l.has_receiver_signature && ["delivered","pod_complete","closed"].includes(l.status)).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <h2 className="text-sm font-bold text-slate-700">POD Status by Load</h2>
        <div className="flex gap-1.5 ml-auto">
          {[
            { id: "all",        label: `All (${activeLoads.length})` },
            { id: "incomplete", label: `Incomplete (${incompleteCount})`, alert: incompleteCount > 0 },
            { id: "complete",   label: `Complete (${completeCount})` },
            { id: "ready",      label: `Settlement Ready (${readyCount})` },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`h-7 px-3 rounded-full text-xs font-medium transition-colors ${
                filter === f.id
                  ? "bg-blue-50 text-blue-700 border border-blue-200"
                  : f.alert
                    ? "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <CheckCircle2 className="w-14 h-14 text-emerald-200 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-500">All loads in this view are documentation-complete</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(load => <LoadPodRow key={load.id} load={load} />)}
        </div>
      )}
    </div>
  );
}