import ReportMetrics from "./ReportMetrics";
import ReportExportButton from "./ReportExportButton";
import { format } from "date-fns";

export default function SettlementReport({ loads, settlements, dateRange }) {
  const settledLoads = loads.filter(l => {
    const isDelivered = ["delivered", "pod_complete", "closed"].includes(l.status);
    const hasAllDocs = l.has_bol && l.has_pod && l.has_driver_signature && l.has_receiver_signature;
    return isDelivered && hasAllDocs;
  });

  const totalSettled = settlements.reduce((sum, s) => sum + (s.net_amount || 0), 0);
  const avgProcessingDays = settlements.length > 0
    ? Math.round(
        settlements.reduce((sum, s) => {
          if (s.period_start && s.created_date) {
            return sum + (new Date(s.created_date) - new Date(s.period_end)) / (1000 * 60 * 60 * 24);
          }
          return sum;
        }, 0) / settlements.length
      )
    : 0;

  const metrics = [
    { label: "Total Settlements", value: settlements.length },
    { label: "Settlement Ready", value: settledLoads.length },
    { label: "Total Amount", value: `$${totalSettled.toLocaleString()}` },
    { label: "Avg Processing Days", value: avgProcessingDays },
  ];

  const statusBreakdown = [
    { status: "pending", label: "Pending", count: settlements.filter(s => s.status === "pending").length, color: "bg-yellow-100 text-yellow-700" },
    { status: "approved", label: "Approved", count: settlements.filter(s => s.status === "approved").length, color: "bg-blue-100 text-blue-700" },
    { status: "paid", label: "Paid", count: settlements.filter(s => s.status === "paid").length, color: "bg-green-100 text-green-700" },
  ];

  const handleExport = (format) => {
    if (format === "csv") {
      const csv = "Driver,Period,Load Count,Gross Amount,Deductions,Net Amount,Status\n" +
        settlements.map(s => `${s.driver_name},${s.period_start}-${s.period_end},${s.load_count},${s.gross_amount},${s.deductions},${s.net_amount},${s.status}`).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `settlement-report-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Settlement Report</h2>
          <p className="text-xs text-slate-500 mt-1">
            {format(dateRange.start, "MMM d, yyyy")} — {format(dateRange.end, "MMM d, yyyy")}
          </p>
        </div>
        <ReportExportButton reportName="settlement" onExport={handleExport} />
      </div>

      <ReportMetrics metrics={metrics} />

      {/* Settlement status breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statusBreakdown.map(item => (
          <div key={item.status} className="bg-white border border-slate-200 rounded-lg p-4">
            <p className="text-xs text-slate-500 font-semibold mb-2 uppercase">{item.label}</p>
            <p className={`text-3xl font-bold ${item.color.split(" ")[1]}`}>{item.count}</p>
          </div>
        ))}
      </div>

      {/* Settlement readiness */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Settlement Readiness</h3>
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-600">Loads Ready for Settlement</span>
              <span className="text-sm font-bold text-slate-900">{Math.round((settledLoads.length / loads.length) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${(settledLoads.length / loads.length) * 100}%` }} />
            </div>
            <p className="text-xs text-slate-500 mt-1">{settledLoads.length} of {loads.length} loads</p>
          </div>
        </div>
      </div>

      {/* Recent settlements */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Recent Settlements</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Driver</th>
                <th className="text-center px-3 py-2 font-semibold text-slate-700">Loads</th>
                <th className="text-right px-3 py-2 font-semibold text-slate-700">Gross</th>
                <th className="text-right px-3 py-2 font-semibold text-slate-700">Deductions</th>
                <th className="text-right px-3 py-2 font-semibold text-slate-700">Net</th>
                <th className="text-center px-3 py-2 font-semibold text-slate-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {settlements.slice(0, 10).map((settlement, idx) => (
                <tr key={settlement.id} className={idx % 2 === 0 ? "bg-slate-50" : ""}>
                  <td className="px-3 py-2 text-slate-700 font-medium">{settlement.driver_name}</td>
                  <td className="text-center px-3 py-2 text-slate-900">{settlement.load_count}</td>
                  <td className="text-right px-3 py-2 text-slate-900">${settlement.gross_amount.toFixed(2)}</td>
                  <td className="text-right px-3 py-2 text-slate-900">${settlement.deductions.toFixed(2)}</td>
                  <td className="text-right px-3 py-2 font-semibold text-slate-900">${settlement.net_amount.toFixed(2)}</td>
                  <td className="text-center px-3 py-2">
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${
                      settlement.status === "paid" ? "bg-green-100 text-green-700" :
                      settlement.status === "approved" ? "bg-blue-100 text-blue-700" :
                      "bg-yellow-100 text-yellow-700"
                    }`}>
                      {settlement.status}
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