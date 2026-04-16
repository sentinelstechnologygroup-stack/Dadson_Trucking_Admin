import ReportMetrics from "./ReportMetrics";
import ReportExportButton from "./ReportExportButton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { format } from "date-fns";

export default function OperationalPerformanceReport({ loads, drivers, dateRange }) {
  const completedLoads = loads.filter(l => ["delivered", "pod_complete", "closed"].includes(l.status));
  const exceptionalLoads = loads.filter(l => l.status === "exception");

  const avgDeliveryDays = completedLoads.length > 0
    ? Math.round(
        completedLoads.reduce((sum, l) => {
          if (l.pickup_date && l.delivery_date) {
            return sum + (new Date(l.delivery_date) - new Date(l.pickup_date)) / (1000 * 60 * 60 * 24);
          }
          return sum;
        }, 0) / completedLoads.length
      )
    : 0;

  const metrics = [
    { label: "Total Loads", value: loads.length },
    { label: "Completed", value: completedLoads.length },
    { label: "Completion Rate", value: `${loads.length > 0 ? Math.round((completedLoads.length / loads.length) * 100) : 0}%` },
    { label: "Avg Delivery Days", value: avgDeliveryDays },
  ];

  // Chart data: loads by status
  const statusData = [
    { name: "Draft", count: loads.filter(l => l.status === "draft").length },
    { name: "Assigned", count: loads.filter(l => l.status === "assigned").length },
    { name: "In Transit", count: loads.filter(l => l.status === "in_transit").length },
    { name: "Delivered", count: loads.filter(l => l.status === "delivered").length },
    { name: "Exception", count: loads.filter(l => l.status === "exception").length },
  ].filter(s => s.count > 0);

  const handleExport = (format) => {
    if (format === "csv") {
      const csv = "Status,Count\n" + statusData.map(s => `${s.name},${s.count}`).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `operational-performance-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Operational Performance Report</h2>
          <p className="text-xs text-slate-500 mt-1">
            {format(dateRange.start, "MMM d, yyyy")} — {format(dateRange.end, "MMM d, yyyy")}
          </p>
        </div>
        <ReportExportButton reportName="operational-performance" onExport={handleExport} />
      </div>

      <ReportMetrics metrics={metrics} />

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Load Status Distribution */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Loads by Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Active Drivers */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Driver Status Distribution</h3>
          <div className="space-y-2">
            {[
              { status: "on_load", label: "On Load", color: "bg-blue-100 text-blue-700" },
              { status: "available", label: "Available", color: "bg-green-100 text-green-700" },
              { status: "off_duty", label: "Off Duty", color: "bg-yellow-100 text-yellow-700" },
            ].map(item => {
              const count = drivers.filter(d => d.status === item.status).length;
              return (
                <div key={item.status} className="flex items-center justify-between">
                  <span className="text-xs text-slate-600">{item.label}</span>
                  <span className={`text-sm font-bold px-2 py-1 rounded ${item.color}`}>{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Summary Table */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Key Metrics Summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Metric</th>
                <th className="text-right px-3 py-2 font-semibold text-slate-700">Value</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: "Total Loads", value: loads.length },
                { label: "Completed Loads", value: completedLoads.length },
                { label: "Exceptional Loads", value: exceptionalLoads.length },
                { label: "Total Drivers", value: drivers.length },
                { label: "Active Drivers", value: drivers.filter(d => d.status === "on_load").length },
              ].map((row, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? "bg-slate-50" : ""}>
                  <td className="px-3 py-2 text-slate-700">{row.label}</td>
                  <td className="text-right px-3 py-2 font-semibold text-slate-900">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}