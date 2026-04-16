import { CheckCircle2, XCircle, AlertCircle, Clock, ThumbsUp, Banknote } from "lucide-react";

function KpiCard({ icon: Icon, label, value, color, bg, onClick, alert }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg border bg-white transition-all cursor-pointer flex-1 min-w-[130px] ${
        alert && value > 0
          ? "border-orange-200 bg-orange-50/30 hover:border-orange-300"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${bg}`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div className="text-left min-w-0">
        <p className={`text-2xl font-bold tabular-nums leading-none ${alert && value > 0 ? "text-orange-600" : "text-slate-900"}`}>{value}</p>
        <p className="text-xs mt-0.5 font-medium text-slate-500 truncate">{label}</p>
      </div>
    </button>
  );
}

export default function SettlementKpiRow({ readyCount, blockedCount, reviewCount, pendingCount, approvedCount, paidCount, onFilter }) {
  return (
    <div className="flex items-stretch gap-3 overflow-x-auto pb-1">
      <KpiCard icon={CheckCircle2} label="Ready for Settlement" value={readyCount}   color="text-emerald-600" bg="bg-emerald-50" onClick={() => onFilter("ready")}        alert={false} />
      <KpiCard icon={XCircle}      label="Blocked"              value={blockedCount} color="text-red-600"     bg="bg-red-50"     onClick={() => onFilter("blocked")}       alert />
      <KpiCard icon={AlertCircle}  label="Needs Review"         value={reviewCount}  color="text-amber-600"   bg="bg-amber-50"   onClick={() => onFilter("needs_review")}  alert />
      <KpiCard icon={Clock}        label="Settlements Pending"  value={pendingCount} color="text-violet-600"  bg="bg-violet-50"  onClick={() => onFilter("all")}           alert />
      <KpiCard icon={ThumbsUp}     label="Approved"             value={approvedCount}color="text-blue-600"    bg="bg-blue-50"    onClick={() => onFilter("all")}           alert={false} />
      <KpiCard icon={Banknote}     label="Paid"                 value={paidCount}    color="text-emerald-700" bg="bg-emerald-50" onClick={() => onFilter("all")}           alert={false} />
    </div>
  );
}