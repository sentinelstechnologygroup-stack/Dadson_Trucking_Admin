import { AlertTriangle, Clock, CheckCircle2, Calendar } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const SERVICE_LABELS = {
  oil_change: "Oil Change",
  tire_inspection: "Tire Inspection",
  brake_inspection: "Brake Inspection",
  annual_dot_inspection: "Annual DOT Inspection",
  transmission_service: "Transmission Service",
  fluid_flush: "Fluid Flush",
  battery_check: "Battery Check",
  other: "Other Service",
};

export default function MaintenanceSchedulePanel({ vehicle, schedules }) {
  const sortedSchedules = [...schedules].sort((a, b) => {
    const statusOrder = { overdue: 0, due_soon: 1, current: 2 };
    return statusOrder[a.status] - statusOrder[b.status];
  });

  const getStatusIcon = (status) => {
    if (status === "overdue") return <AlertTriangle className="w-4 h-4 text-red-600" />;
    if (status === "due_soon") return <Clock className="w-4 h-4 text-amber-600" />;
    return <CheckCircle2 className="w-4 h-4 text-green-600" />;
  };

  const getStatusBadge = (status) => {
    if (status === "overdue") return { label: "Overdue", bg: "bg-red-100", text: "text-red-700", dot: "bg-red-500" };
    if (status === "due_soon") return { label: "Due Soon", bg: "bg-amber-100", text: "text-amber-700", dot: "bg-amber-500" };
    return { label: "Current", bg: "bg-green-100", text: "text-green-700", dot: "bg-green-500" };
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
        <p className="text-sm font-bold text-slate-700">Maintenance Schedule</p>
      </div>

      <div className="p-4 space-y-2">
        {sortedSchedules.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">No maintenance schedules configured</p>
        ) : (
          sortedSchedules.map((schedule, i) => {
            const badge = getStatusBadge(schedule.status);
            return (
              <div
                key={i}
                className={`flex items-start gap-3 p-3 rounded-lg border ${
                  schedule.status === "overdue"
                    ? "border-red-200 bg-red-50"
                    : schedule.status === "due_soon"
                    ? "border-amber-200 bg-amber-50"
                    : "border-slate-100 bg-slate-50"
                }`}
              >
                {getStatusIcon(schedule.status)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{SERVICE_LABELS[schedule.service_type] || schedule.service_type}</p>
                  <div className="mt-1.5 space-y-1 text-xs text-slate-600">
                    {schedule.next_due_date && (
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Due: {new Date(schedule.next_due_date).toLocaleDateString()}
                      </div>
                    )}
                    {schedule.next_due_mileage && (
                      <p>Mileage: {schedule.next_due_mileage?.toLocaleString()} mi</p>
                    )}
                  </div>
                </div>
                <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${badge.bg} ${badge.text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                  {badge.label}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}