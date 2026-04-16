import ReportMetrics from "./ReportMetrics";
import ReportExportButton from "./ReportExportButton";
import { format } from "date-fns";

export default function DriverPerformanceReport({ drivers, loads, dateRange }) {
  const driverMetrics = drivers.map(driver => {
    const driverLoads = loads.filter(l => l.driver_id === driver.id);
    const completedLoads = driverLoads.filter(l => ["delivered", "pod_complete", "closed"].includes(l.status));
    const onTimeLoads = completedLoads.filter(l => !l.delivery_date || new Date(l.updated_date) <= new Date(l.delivery_date));

    return {
      id: driver.id,
      name: driver.name,
      totalLoads: driverLoads.length,
      completedLoads: completedLoads.length,
      onTime: onTimeLoads.length,
      onTimeRate: completedLoads.length > 0 ? Math.round((onTimeLoads.length / completedLoads.length) * 100) : 0,
      status: driver.status,
    };
  }).filter(d => d.totalLoads > 0);

  const avgOnTimeRate = driverMetrics.length > 0
    ? Math.round(driverMetrics.reduce((sum, d) => sum + d.onTimeRate, 0) / driverMetrics.length)
    : 0;

  const topPerformer = driverMetrics.sort((a, b) => b.onTimeRate - a.onTimeRate)[0];

  const metrics = [
    { label: "Total Drivers", value: driverMetrics.length },
    { label: "Avg On-Time Rate", value: `${avgOnTimeRate}%` },
    { label: "Top Performer", value: topPerformer?.name || "N/A" },
    { label: "Total Loads", value: driverMetrics.reduce((sum, d) => sum + d.totalLoads, 0) },
  ];

  const handleExport = (format) => {
    if (format === "csv") {
      const csv = "Driver,Total Loads,Completed,On-Time Rate\n" + 
        driverMetrics.map(d => `${d.name},${d.totalLoads},${d.completedLoads},${d.onTimeRate}%`).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `driver-performance-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Driver Performance Report</h2>
          <p className="text-xs text-slate-500 mt-1">
            {format(dateRange.start, "MMM d, yyyy")} — {format(dateRange.end, "MMM d, yyyy")}
          </p>
        </div>
        <ReportExportButton reportName="driver-performance" onExport={handleExport} />
      </div>

      <ReportMetrics metrics={metrics} />

      {/* Driver Performance Table */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Driver Performance Details</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Driver</th>
                <th className="text-right px-3 py-2 font-semibold text-slate-700">Total Loads</th>
                <th className="text-right px-3 py-2 font-semibold text-slate-700">Completed</th>
                <th className="text-right px-3 py-2 font-semibold text-slate-700">On-Time</th>
                <th className="text-right px-3 py-2 font-semibold text-slate-700">On-Time Rate</th>
                <th className="text-center px-3 py-2 font-semibold text-slate-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {driverMetrics.sort((a, b) => b.totalLoads - a.totalLoads).map((driver, idx) => (
                <tr key={driver.id} className={idx % 2 === 0 ? "bg-slate-50" : ""}>
                  <td className="px-3 py-2 text-slate-700 font-medium">{driver.name}</td>
                  <td className="text-right px-3 py-2 text-slate-900">{driver.totalLoads}</td>
                  <td className="text-right px-3 py-2 text-slate-900">{driver.completedLoads}</td>
                  <td className="text-right px-3 py-2 text-slate-900">{driver.onTime}</td>
                  <td className="text-right px-3 py-2 font-semibold text-slate-900">{driver.onTimeRate}%</td>
                  <td className="text-center px-3 py-2">
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${
                      driver.status === "on_load" ? "bg-blue-100 text-blue-700" :
                      driver.status === "available" ? "bg-green-100 text-green-700" :
                      "bg-slate-100 text-slate-700"
                    }`}>
                      {driver.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}