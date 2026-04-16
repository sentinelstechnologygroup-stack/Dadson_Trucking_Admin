import { Truck, UserCheck, Clock, AlertTriangle, FileWarning, DollarSign } from "lucide-react";

function KpiCard({ icon: Icon, label, value, color, bg, onClick, active }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all cursor-pointer flex-1 min-w-[140px] ${
        active ? `${bg} border-current shadow-sm` : "bg-white border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${active ? "bg-white/60" : bg}`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div className="text-left min-w-0">
        <p className={`text-2xl font-bold tabular-nums leading-none ${active ? color : "text-slate-900"}`}>{value}</p>
        <p className={`text-xs mt-0.5 font-medium truncate ${active ? color : "text-slate-500"}`}>{label}</p>
      </div>
    </button>
  );
}

export default function DriverKpiRow({ drivers, onTabChange, activeTab }) {
  const total         = drivers.length;
  const onRoute       = drivers.filter(d => d.status === "on_load").length;
  const available     = drivers.filter(d => d.status === "available").length;
  const attention     = drivers.filter(d => d._needsAttention).length;
  const missingDocs   = drivers.filter(d => d._missingDocs).length;
  const pendingPay    = drivers.filter(d => d._pendingSettlement).length;

  return (
    <div className="flex items-stretch gap-3 overflow-x-auto pb-1">
      <KpiCard icon={Truck}        label="On Route"        value={onRoute}    color="text-blue-600"    bg="bg-blue-50"    onClick={() => onTabChange("on_load")}         active={activeTab === "on_load"} />
      <KpiCard icon={UserCheck}    label="Available"       value={available}  color="text-emerald-600" bg="bg-emerald-50" onClick={() => onTabChange("available")}       active={activeTab === "available"} />
      <KpiCard icon={AlertTriangle}label="Needs Attention" value={attention}  color="text-orange-600"  bg="bg-orange-50"  onClick={() => onTabChange("needs_attention")} active={activeTab === "needs_attention"} />
      <KpiCard icon={FileWarning}  label="Missing Docs"    value={missingDocs}color="text-red-600"     bg="bg-red-50"     onClick={() => onTabChange("needs_attention")} active={false} />
      <KpiCard icon={DollarSign}   label="Pending Pay"     value={pendingPay} color="text-violet-600"  bg="bg-violet-50"  onClick={() => onTabChange("all")}             active={false} />
    </div>
  );
}