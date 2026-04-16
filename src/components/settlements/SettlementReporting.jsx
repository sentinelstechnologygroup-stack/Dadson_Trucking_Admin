import { useState, useMemo } from "react";
import { BarChart3, Download, X } from "lucide-react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";
import { calculateSettlementPay } from "./SettlementCalculator";

function generateWeeklyReport(loads, drivers) {
  const driverMap = {};
  const today = new Date();
  const weekStart = startOfWeek(today);
  const weekEnd = endOfWeek(today);

  loads.forEach(load => {
    if (!["delivered", "pod_complete", "closed"].includes(load.status)) return;
    const deliveryDate = load.delivery_date ? new Date(load.delivery_date) : null;
    if (!deliveryDate || deliveryDate < weekStart || deliveryDate > weekEnd) return;

    const driverId = load.driver_id;
    if (!driverMap[driverId]) {
      const driver = drivers.find(d => d.id === driverId);
      driverMap[driverId] = {
        id: driverId,
        name: load.driver_name || "Unknown",
        loads: [],
        totalPay: 0,
      };
    }

    const pay = calculateSettlementPay(load);
    driverMap[driverId].loads.push(load);
    driverMap[driverId].totalPay += pay.total;
  });

  return Object.values(driverMap)
    .map(d => ({ ...d, avgPerLoad: d.loads.length > 0 ? d.totalPay / d.loads.length : 0 }))
    .sort((a, b) => b.totalPay - a.totalPay);
}

function generateMonthlyReport(loads, drivers) {
  const driverMap = {};
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);

  loads.forEach(load => {
    if (!["delivered", "pod_complete", "closed"].includes(load.status)) return;
    const deliveryDate = load.delivery_date ? new Date(load.delivery_date) : null;
    if (!deliveryDate || deliveryDate < monthStart || deliveryDate > monthEnd) return;

    const driverId = load.driver_id;
    if (!driverMap[driverId]) {
      driverMap[driverId] = {
        id: driverId,
        name: load.driver_name || "Unknown",
        loads: [],
        totalPay: 0,
      };
    }

    const pay = calculateSettlementPay(load);
    driverMap[driverId].loads.push(load);
    driverMap[driverId].totalPay += pay.total;
  });

  return Object.values(driverMap)
    .map(d => ({ ...d, avgPerLoad: d.loads.length > 0 ? d.totalPay / d.loads.length : 0 }))
    .sort((a, b) => b.totalPay - a.totalPay);
}

export default function SettlementReporting({ loads = [], drivers = [], settlements = [] }) {
  const [view, setView] = useState("weekly");

  const weeklyData = useMemo(() => generateWeeklyReport(loads, drivers), [loads, drivers]);
  const monthlyData = useMemo(() => generateMonthlyReport(loads, drivers), [loads, drivers]);
  const pendingSettlements = useMemo(() => settlements.filter(s => s.status === "pending"), [settlements]);
  const approvedSettlements = useMemo(() => settlements.filter(s => s.status === "approved"), [settlements]);

  const data = view === "weekly" ? weeklyData : monthlyData;
  const totalEarnings = data.reduce((sum, d) => sum + d.totalPay, 0);
  const totalLoads = data.reduce((sum, d) => sum + d.loads.length, 0);

  const handleExportCSV = () => {
    const rows = [
      ["Driver", "Completed Loads", "Total Pay", "Avg Per Load"],
      ...data.map(d => [d.name, d.loads.length, d.totalPay.toFixed(2), d.avgPerLoad.toFixed(2)]),
      [],
      ["Total", totalLoads, totalEarnings.toFixed(2), (totalEarnings / totalLoads).toFixed(2)],
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `settlement-report-${view}-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-800">Settlement Reports</h3>
        </div>
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-1.5 h-7 px-2.5 bg-white border border-slate-200 rounded text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <Download className="w-3 h-3" />
          Export CSV
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-0 px-4 border-b border-slate-100 overflow-x-auto">
        {["weekly", "monthly", "pending", "approved"].map(tab => (
          <button
            key={tab}
            onClick={() => setView(tab)}
            className={`flex-shrink-0 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              view === tab
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
            }`}
          >
            {tab === "weekly" && "Weekly"}
            {tab === "monthly" && "Monthly"}
            {tab === "pending" && `Pending (${pendingSettlements.length})`}
            {tab === "approved" && `Approved (${approvedSettlements.length})`}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="overflow-x-auto">
        {(view === "weekly" || view === "monthly") && (
          <>
            {/* Summary stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 border-b border-slate-100 bg-slate-50">
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Total Drivers</p>
                <p className="text-xl font-bold text-slate-900">{data.length}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Loads Completed</p>
                <p className="text-xl font-bold text-slate-900">{totalLoads}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Total Paid Out</p>
                <p className="text-xl font-bold text-emerald-600">${totalEarnings.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Avg Per Load</p>
                <p className="text-xl font-bold text-slate-900">${(totalEarnings / totalLoads).toFixed(2)}</p>
              </div>
            </div>

            {/* Table */}
            {data.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <p className="text-sm">No completed loads in this period</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-semibold text-slate-700">Driver</th>
                    <th className="px-4 py-2.5 text-center font-semibold text-slate-700">Loads</th>
                    <th className="px-4 py-2.5 text-right font-semibold text-slate-700">Total Pay</th>
                    <th className="px-4 py-2.5 text-right font-semibold text-slate-700">Avg/Load</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{row.name}</td>
                      <td className="px-4 py-3 text-center text-slate-600">{row.loads.length}</td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-600 tabular-nums">
                        ${row.totalPay.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600 tabular-nums">
                        ${row.avgPerLoad.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-bold border-t-2 border-slate-300">
                    <td className="px-4 py-3 text-slate-900">TOTAL</td>
                    <td className="px-4 py-3 text-center text-slate-900">{totalLoads}</td>
                    <td className="px-4 py-3 text-right text-emerald-700 tabular-nums">
                      ${totalEarnings.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-900 tabular-nums">
                      ${(totalEarnings / totalLoads).toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            )}
          </>
        )}

        {view === "pending" && (
          pendingSettlements.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <p className="text-sm">No pending settlements</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold text-slate-700">Driver</th>
                  <th className="px-4 py-2.5 text-center font-semibold text-slate-700">Period</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-slate-700">Amount</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-slate-700">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingSettlements.map((s, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{s.driver_name}</td>
                    <td className="px-4 py-3 text-center text-slate-600">
                      {s.period_start} to {s.period_end}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-amber-600 tabular-nums">
                      ${s.net_amount?.toFixed(2) || "0.00"}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600 text-xs">
                      {format(new Date(s.created_date), "MMM d")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}

        {view === "approved" && (
          approvedSettlements.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <p className="text-sm">No approved settlements</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold text-slate-700">Driver</th>
                  <th className="px-4 py-2.5 text-center font-semibold text-slate-700">Period</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-slate-700">Amount</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-slate-700">Approved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {approvedSettlements.map((s, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{s.driver_name}</td>
                    <td className="px-4 py-3 text-center text-slate-600">
                      {s.period_start} to {s.period_end}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-blue-600 tabular-nums">
                      ${s.net_amount?.toFixed(2) || "0.00"}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600 text-xs">
                      {format(new Date(s.updated_date), "MMM d")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
      </div>
    </div>
  );
}