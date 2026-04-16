import { AlertTriangle, Clock } from "lucide-react";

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

export default function MaintenanceAlertsPanel({ vehicles, schedules }) {
  const alerts = [];

  schedules.forEach(schedule => {
    const vehicle = vehicles.find(v => v.id === schedule.vehicle_id);
    if (vehicle && ["overdue", "due_soon"].includes(schedule.status)) {
      alerts.push({
        ...schedule,
        vehicle_id: vehicle.id,
        truck_id: vehicle.truck_id,
        severity: schedule.status === "overdue" ? "critical" : "warning",
      });
    }
  });

  const sortedAlerts = alerts.sort((a, b) => {
    const severityOrder = { critical: 0, warning: 1 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });

  const criticalCount = alerts.filter(a => a.severity === "critical").length;
  const warningCount = alerts.filter(a => a.severity === "warning").length;

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <p className="text-sm font-bold text-slate-700">Maintenance Alerts</p>
        {(criticalCount > 0 || warningCount > 0) && (
          <div className="flex items-center gap-2">
            {criticalCount > 0 && (
              <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full">
                {criticalCount} critical
              </span>
            )}
            {warningCount > 0 && (
              <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                {warningCount} warning
              </span>
            )}
          </div>
        )}
      </div>

      <div className="p-4">
        {sortedAlerts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-slate-600">All vehicles are up to date on maintenance</p>
          </div>
        ) : (
          <div className="space-y-2">
            {sortedAlerts.map((alert, i) => (
              <div
                key={i}
                className={`flex items-start gap-3 p-3 rounded-lg border-l-2 ${
                  alert.severity === "critical"
                    ? "border-l-red-500 bg-red-50 border border-red-200"
                    : "border-l-amber-500 bg-amber-50 border border-amber-200"
                }`}
              >
                {alert.severity === "critical" ? (
                  <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <Clock className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold ${alert.severity === "critical" ? "text-red-900" : "text-amber-900"}`}>
                    Truck #{alert.truck_id}
                  </p>
                  <p className="text-xs text-slate-700 mt-0.5">
                    {SERVICE_LABELS[alert.service_type] || alert.service_type}
                  </p>
                  <p className={`text-xs font-semibold mt-1 ${alert.severity === "critical" ? "text-red-700" : "text-amber-700"}`}>
                    {alert.status === "overdue" ? "OVERDUE" : "DUE SOON"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}