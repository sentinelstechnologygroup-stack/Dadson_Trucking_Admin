import { Clock, FileX, PenLine, User, CheckCircle2, AlertOctagon } from "lucide-react";

function KpiCard({ icon: Icon, label, value, color, bg, onClick, alert }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg border bg-white border-slate-200 hover:border-slate-300 transition-all cursor-pointer flex-1 min-w-[130px] ${alert && value > 0 ? "border-orange-200 bg-orange-50/40" : ""}`}
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${bg}`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div className="text-left min-w-0">
        <p className={`text-2xl font-bold tabular-nums leading-none ${value > 0 && alert ? "text-orange-600" : "text-slate-900"}`}>{value}</p>
        <p className="text-xs mt-0.5 font-medium text-slate-500 truncate">{label}</p>
      </div>
    </button>
  );
}

export default function DocKpiRow({ docs, loads, onFilter }) {
  const pendingReview  = docs.filter(d => ["pending","needs_review"].includes(d.status || "pending")).length;
  const missingBol     = loads.filter(l => !l.has_bol && !["draft","cancelled","closed"].includes(l.status)).length;
  const missingDriverSig = loads.filter(l => !l.has_driver_signature && ["delivered","at_delivery","awaiting_docs"].includes(l.status)).length;
  const missingRecvSig = loads.filter(l => !l.has_receiver_signature && ["delivered","at_delivery","awaiting_docs"].includes(l.status)).length;
  const podComplete    = loads.filter(l => l.has_bol && l.has_pod && l.has_driver_signature && l.has_receiver_signature).length;
  const blockedLoads   = loads.filter(l => ["awaiting_docs","needs_review"].includes(l.status)).length;

  return (
    <div className="flex items-stretch gap-3 overflow-x-auto pb-1">
      <KpiCard icon={Clock}        label="Awaiting Review"     value={pendingReview}    color="text-amber-600"   bg="bg-amber-50"   onClick={() => onFilter("pending")}      alert />
      <KpiCard icon={FileX}        label="Missing BOL"         value={missingBol}       color="text-red-600"     bg="bg-red-50"     onClick={() => onFilter("")}             alert />
      <KpiCard icon={PenLine}      label="Missing Driver Sig"  value={missingDriverSig} color="text-orange-600"  bg="bg-orange-50"  onClick={() => onFilter("")}             alert />
      <KpiCard icon={User}         label="Missing Recv Sig"    value={missingRecvSig}   color="text-orange-600"  bg="bg-orange-50"  onClick={() => onFilter("")}             alert />
      <KpiCard icon={CheckCircle2} label="POD Complete"        value={podComplete}      color="text-emerald-600" bg="bg-emerald-50" onClick={() => onFilter("approved")}     alert={false} />
      <KpiCard icon={AlertOctagon} label="Loads Blocked"       value={blockedLoads}     color="text-red-600"     bg="bg-red-50"     onClick={() => onFilter("needs_review")} alert />
    </div>
  );
}