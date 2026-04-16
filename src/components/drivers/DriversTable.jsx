import { Phone, MapPin, AlertTriangle, FileWarning, DollarSign, ArrowRight } from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import { formatDistanceToNow } from "date-fns";

export default function DriversTable({ drivers, onSelect }) {
  return (
    <div className="overflow-auto">
      <table className="w-full min-w-[900px] text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 border-b border-slate-200">
            {["Driver", "Status", "Current Load / Route", "Equipment", "Contact", "Doc Status", "Flags", ""].map(h => (
              <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {drivers.map(driver => {
            const needsAttention = driver._needsAttention;
            return (
              <tr
                key={driver.id}
                onClick={() => onSelect(driver)}
                className={`border-b border-slate-100 cursor-pointer transition-colors ${
                  needsAttention ? "bg-orange-50/30 hover:bg-orange-50/60" : "bg-white hover:bg-slate-50/80"
                }`}
              >
                {/* Driver */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm ${
                      driver.status === "on_load"    ? "bg-blue-100 text-blue-700"    :
                      driver.status === "available"  ? "bg-emerald-100 text-emerald-700" :
                      "bg-slate-100 text-slate-500"
                    }`}>
                      {driver.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{driver.name}</p>
                      {driver.home_base && (
                        <p className="text-xs text-slate-400 flex items-center gap-0.5">
                          <MapPin className="w-2.5 h-2.5" />{driver.home_base}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                {/* Status */}
                <td className="px-4 py-3">
                  <StatusBadge status={driver.status || "available"} />
                </td>

                {/* Current load */}
                <td className="px-4 py-3">
                  {driver._activeLoad ? (
                    <div>
                      <p className="text-sm font-mono font-semibold text-blue-700">#{driver._activeLoad.load_number}</p>
                      <p className="text-xs text-slate-500 truncate max-w-[160px]">
                        {driver._activeLoad.origin_city}, {driver._activeLoad.origin_state} → {driver._activeLoad.destination_city}, {driver._activeLoad.destination_state}
                      </p>
                    </div>
                  ) : driver.current_load_number ? (
                    <span className="text-xs font-mono text-slate-500">#{driver.current_load_number}</span>
                  ) : (
                    <span className="text-xs text-slate-400 italic">No active load</span>
                  )}
                </td>

                {/* Equipment */}
                <td className="px-4 py-3">
                  <div className="space-y-0.5">
                    {driver.truck_number   && <p className="text-xs text-slate-600"><span className="text-slate-400">Truck</span> #{driver.truck_number}</p>}
                    {driver.trailer_number && <p className="text-xs text-slate-600"><span className="text-slate-400">Trailer</span> #{driver.trailer_number}</p>}
                    {!driver.truck_number && !driver.trailer_number && <span className="text-xs text-slate-400">—</span>}
                  </div>
                </td>

                {/* Contact */}
                <td className="px-4 py-3">
                  {driver.phone ? (
                    <a
                      href={`tel:${driver.phone}`}
                      onClick={e => e.stopPropagation()}
                      className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      <Phone className="w-3 h-3" />{driver.phone}
                    </a>
                  ) : <span className="text-slate-400 text-sm">—</span>}
                </td>

                {/* Doc status */}
                <td className="px-4 py-3">
                  {driver._missingDocs ? (
                    <span className="flex items-center gap-1 text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                      <FileWarning className="w-3 h-3" /> Missing
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Complete
                    </span>
                  )}
                </td>

                {/* Flags */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {driver._openIssues > 0 && (
                      <span className="flex items-center gap-1 text-xs font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                        <AlertTriangle className="w-3 h-3" />{driver._openIssues}
                      </span>
                    )}
                    {driver._pendingSettlement && (
                      <span className="flex items-center gap-1 text-xs font-semibold bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">
                        <DollarSign className="w-3 h-3" /> Pay
                      </span>
                    )}
                    {!driver._openIssues && !driver._pendingSettlement && (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </div>
                </td>

                {/* Arrow */}
                <td className="px-4 py-3">
                  <ArrowRight className="w-4 h-4 text-slate-300" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}