import { MapPin, Truck, Users, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import StatusBadge from "@/components/admin/StatusBadge";

export default function FleetSummary({ drivers = [], loads = [] }) {
  const navigate = useNavigate();

  const onLoad    = drivers.filter(d => d.status === "on_load");
  const available = drivers.filter(d => d.status === "available");
  const offDuty   = drivers.filter(d => d.status === "off_duty");
  const inactive  = drivers.filter(d => d.status === "inactive");

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900">Fleet Summary</h2>
        </div>
        <button onClick={() => navigate("/Drivers")} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium cursor-pointer">
          Manage <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Status breakdown */}
      <div className="px-5 py-3 border-b border-slate-100 grid grid-cols-4 gap-2 text-center">
        {[
          { label: "On Load",   count: onLoad.length,    color: "text-blue-600"    },
          { label: "Available", count: available.length, color: "text-emerald-600" },
          { label: "Off Duty",  count: offDuty.length,   color: "text-slate-500"   },
          { label: "Inactive",  count: inactive.length,  color: "text-slate-400"   },
        ].map(({ label, count, color }) => (
          <div key={label}>
            <div className={`text-xl font-bold tabular-nums ${color}`}>{count}</div>
            <div className="text-xs text-slate-500 leading-tight">{label}</div>
          </div>
        ))}
      </div>

      {/* Drivers on active loads */}
      <div className="divide-y divide-slate-50">
        {onLoad.length === 0 ? (
          <div className="py-6 text-center">
            <Truck className="w-8 h-8 text-slate-200 mx-auto mb-1.5" />
            <p className="text-xs text-slate-400">No drivers currently on a load</p>
          </div>
        ) : onLoad.slice(0, 4).map(driver => {
          const currentLoad = loads.find(l => l.load_number === driver.current_load_number);
          return (
            <div key={driver.id} className="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => navigate("/Drivers")}>
              <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-blue-700">{driver.name?.charAt(0)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{driver.name}</p>
                {currentLoad ? (
                  <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    {currentLoad.origin_city}, {currentLoad.origin_state} → {currentLoad.destination_city}, {currentLoad.destination_state}
                  </p>
                ) : (
                  <p className="text-xs font-mono text-slate-400">#{driver.current_load_number}</p>
                )}
              </div>
              <StatusBadge status="on_load" showDot={false} />
            </div>
          );
        })}
        {onLoad.length > 4 && (
          <div className="px-5 py-2.5">
            <button onClick={() => navigate("/Drivers")} className="text-xs text-blue-600 hover:text-blue-800 font-medium cursor-pointer">
              +{onLoad.length - 4} more drivers on load →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}