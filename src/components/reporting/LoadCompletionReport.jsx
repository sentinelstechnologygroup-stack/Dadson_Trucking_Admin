import ReportMetrics from "./ReportMetrics";
import ReportExportButton from "./ReportExportButton";
import { format } from "date-fns";

export default function LoadCompletionReport({ loads, dateRange }) {
  const completedLoads = loads.filter(l => ["delivered", "pod_complete", "closed"].includes(l.status));
  const pendingLoads = loads.filter(l => !["delivered", "pod_complete", "closed", "cancelled", "draft"].includes(l.status));
  const exceptionalLoads = loads.filter(l => l.status === "exception");

  const completionRate = loads.length > 0 ? Math.round((completedLoads.length / loads.length) * 100) : 0;

  const metrics = [
    { label: "Total Loads", value: loads.length },
    { label: "Completed", value: completedLoads.length },
    { label: "Pending", value: pendingLoads.length },
    { label: "Completion Rate", value: `${completionRate}%` },
  ];

  const statusBreakdown = [
    { status: "draft", label: "Draft", count: loads.filter(l => l.status === "draft").length, color: "bg-slate-100 text-slate-700" },
    { status: "assigned", label: "Assigned", count: loads.filter(l => l.status === "assigned").length, color: "bg-blue-100 text-blue-700" },
    { status: "at_pickup", label: "At Pickup", count: loads.filter(l => l.status === "at_pickup").length, color: "bg-yellow-100 text-yellow-700" },
    { status: "in_transit", label: "In Transit", count: loads.filter(l => l.status === "in_transit").length, color: "bg-orange-100 text-orange-700" },
    { status: "at_delivery", label: "At Delivery", count: loads.filter(l => l.status === "at_delivery").length, color: "bg-purple-100 text-purple-700" },
    { status: "delivered", label: "Delivered", count: loads.filter(l => l.status === "delivered").length, color: "bg-green-100 text-green-700" },
    { status: "exception", label: "Exception", count: loads.filter(l => l.status === "exception").length, color: "bg-red-100 text-red-700" },
  ].filter(s => s.count > 0);

  const handleExport = (format) => {
    if (format === "csv") {
      const csv = "Status,Count\n" + statusBreakdown.map(s => `${s.label},${s.count}`).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `load-completion-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Load Completion Report</h2>
          <p className="text-xs text-slate-500 mt-1">
            {format(dateRange.start, "MMM d, yyyy")} — {format(dateRange.end, "MMM d, yyyy")}
          </p>
        </div>
        <ReportExportButton reportName="load-completion" onExport={handleExport} />
      </div>

      <ReportMetrics metrics={metrics} />

      {/* Status breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Load Status Distribution</h3>
          <div className="space-y-2">
            {statusBreakdown.map(item => (
              <div key={item.status} className="flex items-center justify-between">
                <span className="text-xs text-slate-600">{item.label}</span>
                <span className={`text-sm font-bold px-2 py-1 rounded text-center min-w-[50px] ${item.color}`}>
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Completion progress */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Completion Progress</h3>
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-600">Overall Completion</span>
                <span className="text-sm font-bold text-slate-900">{completionRate}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full transition-all" style={{ width: `${completionRate}%` }} />
              </div>
            </div>
            <div className="pt-2 space-y-1 text-xs">
              <p><span className="text-slate-600">Completed:</span> <span className="font-semibold text-slate-900">{completedLoads.length}</span></p>
              <p><span className="text-slate-600">Pending:</span> <span className="font-semibold text-slate-900">{pendingLoads.length}</span></p>
              <p><span className="text-slate-600">Exceptions:</span> <span className="font-semibold text-red-600">{exceptionalLoads.length}</span></p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent completed loads */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Recent Completed Loads</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Load #</th>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Driver</th>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Route</th>
                <th className="text-right px-3 py-2 font-semibold text-slate-700">Rate</th>
                <th className="text-right px-3 py-2 font-semibold text-slate-700">Delivery Date</th>
              </tr>
            </thead>
            <tbody>
              {completedLoads.slice(0, 10).map((load, idx) => (
                <tr key={load.id} className={idx % 2 === 0 ? "bg-slate-50" : ""}>
                  <td className="px-3 py-2 font-mono text-slate-700">#{load.load_number}</td>
                  <td className="px-3 py-2 text-slate-700">{load.driver_name}</td>
                  <td className="px-3 py-2 text-slate-600">{load.origin_city} → {load.destination_city}</td>
                  <td className="text-right px-3 py-2 text-slate-900 font-semibold">${load.rate}</td>
                  <td className="text-right px-3 py-2 text-slate-700">{load.delivery_date ? format(new Date(load.delivery_date), "MMM d, yyyy") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}