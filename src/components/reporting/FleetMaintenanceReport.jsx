import ReportMetrics from "./ReportMetrics";
import ReportExportButton from "./ReportExportButton";
import { format } from "date-fns";

export default function FleetMaintenanceReport({ vehicles, maintenanceHistory, maintenanceSchedules, dateRange }) {
  const criticalVehicles = vehicles.filter(v => {
    const schedules = maintenanceSchedules.filter(s => s.vehicle_id === v.id && s.status === "overdue");
    return schedules.length > 0;
  });

  const dueSoonVehicles = vehicles.filter(v => {
    const schedules = maintenanceSchedules.filter(s => s.vehicle_id === v.id && s.status === "due_soon");
    return schedules.length > 0;
  });

  const totalCost = maintenanceHistory.reduce((sum, h) => sum + (h.cost || 0), 0);
  const overdueTasks = maintenanceSchedules.filter(s => s.status === "overdue").length;

  const metrics = [
    { label: "Total Vehicles", value: vehicles.length },
    { label: "Critical (Overdue)", value: criticalVehicles.length },
    { label: "Total Maintenance Cost", value: `$${totalCost.toLocaleString()}` },
    { label: "Overdue Tasks", value: overdueTasks },
  ];

  const alertLevels = [
    { level: "critical", label: "Critical (Overdue)", count: criticalVehicles.length, color: "bg-red-100 text-red-700" },
    { level: "warning", label: "Warning (Due Soon)", count: dueSoonVehicles.length, color: "bg-yellow-100 text-yellow-700" },
    { level: "normal", label: "Normal", count: vehicles.filter(v => !criticalVehicles.includes(v) && !dueSoonVehicles.includes(v)).length, color: "bg-green-100 text-green-700" },
  ];

  const handleExport = (format) => {
    if (format === "csv") {
      const csv = "Truck ID,Status,Current Mileage,Scheduled Tasks,Overdue Tasks,Due Soon Tasks,Total Cost\n" +
        vehicles.map(v => {
          const history = maintenanceHistory.filter(h => h.vehicle_id === v.id);
          const schedules = maintenanceSchedules.filter(s => s.vehicle_id === v.id);
          const overdue = schedules.filter(s => s.status === "overdue").length;
          const dueSoon = schedules.filter(s => s.status === "due_soon").length;
          return `${v.truck_id},${v.status},${v.current_mileage},${schedules.length},${overdue},${dueSoon},${history.reduce((sum, h) => sum + (h.cost || 0), 0)}`;
        }).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fleet-maintenance-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Fleet Maintenance Report</h2>
          <p className="text-xs text-slate-500 mt-1">
            {format(dateRange.start, "MMM d, yyyy")} — {format(dateRange.end, "MMM d, yyyy")}
          </p>
        </div>
        <ReportExportButton reportName="fleet-maintenance" onExport={handleExport} />
      </div>

      <ReportMetrics metrics={metrics} />

      {/* Alert levels */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {alertLevels.map(item => (
          <div key={item.level} className="bg-white border border-slate-200 rounded-lg p-4">
            <p className="text-xs text-slate-500 font-semibold mb-2 uppercase">{item.label}</p>
            <p className={`text-3xl font-bold ${item.color.split(" ")[1]}`}>{item.count}</p>
          </div>
        ))}
      </div>

      {/* Fleet status */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Fleet Status Summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Truck ID</th>
                <th className="text-center px-3 py-2 font-semibold text-slate-700">Status</th>
                <th className="text-right px-3 py-2 font-semibold text-slate-700">Mileage</th>
                <th className="text-center px-3 py-2 font-semibold text-slate-700">Tasks</th>
                <th className="text-center px-3 py-2 font-semibold text-slate-700">Overdue</th>
                <th className="text-center px-3 py-2 font-semibold text-slate-700">Due Soon</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((vehicle, idx) => {
                const schedules = maintenanceSchedules.filter(s => s.vehicle_id === vehicle.id);
                const overdue = schedules.filter(s => s.status === "overdue").length;
                const dueSoon = schedules.filter(s => s.status === "due_soon").length;
                return (
                  <tr key={vehicle.id} className={idx % 2 === 0 ? "bg-slate-50" : ""}>
                    <td className="px-3 py-2 font-mono text-slate-700 font-semibold">{vehicle.truck_id}</td>
                    <td className="text-center px-3 py-2">
                      <span className={`text-xs font-semibold px-2 py-1 rounded capitalize ${
                        vehicle.status === "active" ? "bg-green-100 text-green-700" :
                        vehicle.status === "maintenance" ? "bg-yellow-100 text-yellow-700" :
                        "bg-slate-100 text-slate-700"
                      }`}>
                        {vehicle.status}
                      </span>
                    </td>
                    <td className="text-right px-3 py-2 text-slate-900">{vehicle.current_mileage.toLocaleString()}</td>
                    <td className="text-center px-3 py-2 text-slate-900">{schedules.length}</td>
                    <td className="text-center px-3 py-2">
                      {overdue > 0 ? <span className="text-xs font-bold text-red-600">{overdue}</span> : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="text-center px-3 py-2">
                      {dueSoon > 0 ? <span className="text-xs font-bold text-yellow-600">{dueSoon}</span> : <span className="text-slate-400">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent maintenance */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Recent Maintenance Records</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Truck</th>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Service Type</th>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Date</th>
                <th className="text-right px-3 py-2 font-semibold text-slate-700">Cost</th>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Vendor</th>
              </tr>
            </thead>
            <tbody>
              {maintenanceHistory.slice(0, 10).map((record, idx) => (
                <tr key={record.id} className={idx % 2 === 0 ? "bg-slate-50" : ""}>
                  <td className="px-3 py-2 font-mono text-slate-700">{record.truck_id}</td>
                  <td className="px-3 py-2 text-slate-700 capitalize">{record.service_type_label || record.service_type}</td>
                  <td className="px-3 py-2 text-slate-600">{format(new Date(record.service_date), "MMM d, yyyy")}</td>
                  <td className="text-right px-3 py-2 font-semibold text-slate-900">${record.cost?.toFixed(2) || "—"}</td>
                  <td className="px-3 py-2 text-slate-600">{record.vendor || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}