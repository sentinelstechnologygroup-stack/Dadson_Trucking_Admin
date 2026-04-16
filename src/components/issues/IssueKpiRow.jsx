import { AlertOctagon, Zap, FileX, Truck, DollarSign, CheckCircle2 } from "lucide-react";

function KpiCard({ icon: Icon, label, value, color, bg, borderColor, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg border bg-white hover:shadow-sm transition-all cursor-pointer flex-1 min-w-[130px] ${value > 0 ? borderColor : "border-slate-200"}`}
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${bg}`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div className="text-left min-w-0">
        <p className={`text-2xl font-bold tabular-nums leading-none ${value > 0 ? color : "text-slate-400"}`}>{value}</p>
        <p className="text-xs mt-0.5 font-medium text-slate-500 truncate">{label}</p>
      </div>
    </button>
  );
}

export default function IssueKpiRow({ openCount, criticalCount, missingDocCount, deliveryCount, settlementCount, resolvedToday, onFilter }) {
  return (
    <div className="flex items-stretch gap-3 overflow-x-auto pb-1">
      <KpiCard icon={AlertOctagon} label="Open Issues"        value={openCount}       color="text-red-600"     bg="bg-red-50"     borderColor="border-red-200"     onClick={() => onFilter("open")} />
      <KpiCard icon={Zap}          label="Critical"           value={criticalCount}   color="text-red-700"     bg="bg-red-100"    borderColor="border-red-300"     onClick={() => onFilter("critical")} />
      <KpiCard icon={FileX}        label="Missing Documents"  value={missingDocCount} color="text-orange-600"  bg="bg-orange-50"  borderColor="border-orange-200"  onClick={() => onFilter("docs")} />
      <KpiCard icon={Truck}        label="Delivery Issues"    value={deliveryCount}   color="text-amber-600"   bg="bg-amber-50"   borderColor="border-amber-200"   onClick={() => onFilter("delivery")} />
      <KpiCard icon={DollarSign}   label="Settlement Blockers"value={settlementCount} color="text-violet-600"  bg="bg-violet-50"  borderColor="border-violet-200"  onClick={() => onFilter("settlement")} />
      <KpiCard icon={CheckCircle2} label="Resolved Today"     value={resolvedToday}   color="text-emerald-600" bg="bg-emerald-50" borderColor="border-emerald-200" onClick={() => onFilter("resolved")} />
    </div>
  );
}