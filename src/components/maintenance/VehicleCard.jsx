import { AlertTriangle, CheckCircle2, Clock, Truck } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import StatusBadge from "@/components/admin/StatusBadge";

export default function VehicleCard({ vehicle, schedules, onSelect }) {
  const alerts = schedules.filter(s => ["due_soon", "overdue"].includes(s.status));
  const hasOverdue = schedules.some(s => s.status === "overdue");

  return (
    <button
      onClick={onSelect}
      className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md hover:border-slate-300 transition-all text-left"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-bold text-slate-900">#{vehicle.truck_id}</h3>
          </div>
          {vehicle.vin && (
            <p className="text-xs text-slate-500 mt-0.5 font-mono">{vehicle.vin}</p>
          )}
        </div>
        <StatusBadge status={vehicle.status} showDot={true} className="text-xs" />
      </div>

      <div className="space-y-2 text-xs mb-3">
        {vehicle.license_plate && (
          <div className="flex justify-between">
            <span className="text-slate-500">License Plate:</span>
            <span className="font-semibold text-slate-800 font-mono">{vehicle.license_plate}</span>
          </div>
        )}
        {vehicle.assigned_driver_name && (
          <div className="flex justify-between">
            <span className="text-slate-500">Driver:</span>
            <span className="font-semibold text-slate-800">{vehicle.assigned_driver_name}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-slate-500">Mileage:</span>
          <span className="font-semibold text-slate-800">{vehicle.current_mileage?.toLocaleString() || 0} mi</span>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className={`p-2 rounded border-l-2 ${hasOverdue ? "border-l-red-500 bg-red-50" : "border-l-amber-500 bg-amber-50"}`}>
          <div className="flex items-center gap-1.5">
            {hasOverdue ? (
              <AlertTriangle className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
            ) : (
              <Clock className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
            )}
            <p className={`text-xs font-semibold ${hasOverdue ? "text-red-700" : "text-amber-700"}`}>
              {alerts.length} maintenance alert{alerts.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      )}
    </button>
  );
}