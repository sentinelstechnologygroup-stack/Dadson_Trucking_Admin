import { Package, Truck, FileX, AlertTriangle, Users, CheckCircle2, DollarSign } from "lucide-react";
import { useNavigate } from "react-router-dom";

function KpiCard({ label, value, icon: Icon, accent, sub, onClick, alert }) {
  return (
    <button
      onClick={onClick}
      className="bg-white border border-slate-200 rounded-lg p-4 text-left hover:shadow-md hover:border-slate-300 transition-all duration-150 cursor-pointer w-full group relative overflow-hidden"
    >
      {alert && (
        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
      )}
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${accent}`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
      </div>
      <div className="text-2xl font-bold tabular-nums text-slate-900 leading-none">{value ?? "—"}</div>
      <div className="text-xs font-semibold text-slate-500 mt-1.5 leading-tight">{label}</div>
      {sub && <div className="text-xs text-slate-400 mt-0.5">{sub}</div>}
    </button>
  );
}

export default function KpiRow({ loads = [], drivers = [], issues = [], settlements = [] }) {
  const navigate = useNavigate();

  const today = new Date().toISOString().split("T")[0];

  const activeLoads    = loads.filter(l => ["assigned","at_pickup","in_transit","at_delivery"].includes(l.status)).length;
  const deliveringToday = loads.filter(l => l.delivery_date === today && ["in_transit","at_delivery"].includes(l.status)).length;
  const awaitingDocs   = loads.filter(l => l.status === "awaiting_docs" || (["delivered","in_transit"].includes(l.status) && !l.has_pod)).length;
  const openExceptions = issues.filter(i => i.status === "open").length;
  const driversOnRoute = drivers.filter(d => d.status === "on_load").length;
  const completedToday = loads.filter(l => l.status === "delivered" && l.delivery_date === today).length;
  const pendingSettlements = settlements.filter(s => s.status === "pending").length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
      <KpiCard label="Active Loads"        value={activeLoads}         icon={Package}      accent="bg-blue-600"    onClick={() => navigate("/Loads")} />
      <KpiCard label="Delivering Today"    value={deliveringToday}     icon={Truck}        accent="bg-violet-600"  onClick={() => navigate("/Loads")} />
      <KpiCard label="Awaiting Docs"       value={awaitingDocs}        icon={FileX}        accent="bg-orange-500"  alert={awaitingDocs > 0} onClick={() => navigate("/Documents")} />
      <KpiCard label="Open Exceptions"     value={openExceptions}      icon={AlertTriangle} accent="bg-red-500"    alert={openExceptions > 0} onClick={() => navigate("/Issues")} />
      <KpiCard label="Drivers On Route"    value={driversOnRoute}      icon={Users}        accent="bg-emerald-600" sub={`of ${drivers.length} total`} onClick={() => navigate("/Drivers")} />
      <KpiCard label="Completed Today"     value={completedToday}      icon={CheckCircle2} accent="bg-teal-600"    onClick={() => navigate("/Loads")} />
      <KpiCard label="Pending Settlements" value={pendingSettlements}  icon={DollarSign}   accent="bg-slate-600"   onClick={() => navigate("/Settlements")} />
    </div>
  );
}