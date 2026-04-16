import { formatDistanceToNow } from "date-fns";
import { Calendar, Wrench, DollarSign } from "lucide-react";

const SERVICE_LABELS = {
  oil_change: "Oil Change",
  tire_inspection: "Tire Inspection",
  brake_inspection: "Brake Inspection",
  annual_dot_inspection: "Annual DOT Inspection",
  transmission_service: "Transmission Service",
  fluid_flush: "Fluid Flush",
  battery_check: "Battery Check",
  repair: "Repair",
  other: "Other Service",
};

export default function MaintenanceHistoryPanel({ history }) {
  const sortedHistory = [...history].sort((a, b) => new Date(b.service_date) - new Date(a.service_date));

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
        <p className="text-sm font-bold text-slate-700">Service History</p>
      </div>

      <div className="p-4">
        {sortedHistory.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">No service history</p>
        ) : (
          <div className="space-y-3">
            {sortedHistory.map((record, i) => (
              <div key={i} className="flex gap-3 pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                <Wrench className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{SERVICE_LABELS[record.service_type] || record.service_type}</p>
                  <div className="mt-1 space-y-1 text-xs text-slate-600">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(record.service_date).toLocaleDateString()} · {formatDistanceToNow(new Date(record.service_date), { addSuffix: true })}
                    </div>
                    {record.mileage_at_service && (
                      <p className="text-slate-500">{record.mileage_at_service?.toLocaleString()} mi</p>
                    )}
                    {record.vendor && (
                      <p className="text-slate-500">{record.vendor}</p>
                    )}
                    {record.cost && (
                      <div className="flex items-center gap-1 text-slate-700 font-medium">
                        <DollarSign className="w-3 h-3" />
                        {record.cost?.toFixed(2)}
                      </div>
                    )}
                  </div>
                  {record.description && (
                    <p className="text-xs text-slate-600 mt-1 italic">{record.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}