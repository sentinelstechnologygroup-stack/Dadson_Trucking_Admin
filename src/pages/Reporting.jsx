// src/pages/Reporting.jsx
import { useMemo, useState } from "react";
import { driversRepository, loadsRepository } from "@/repositories";
import { useEffect } from "react";

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
      <span className="text-slate-300">{label}</span>
      <span className="font-medium text-slate-100">{value}</span>
    </div>
  );
}

export default function ReportingPage() {
  const [drivers, setDrivers] = useState([]);
  const [loads, setLoads] = useState([]);
  const [reportType, setReportType] = useState("operations");

  useEffect(() => {
    Promise.all([driversRepository.list(), loadsRepository.list()])
      .then(([driverData, loadData]) => {
        setDrivers(driverData);
        setLoads(loadData);
      })
      .catch((error) => console.error("Reporting load failed:", error));
  }, []);

  const summary = useMemo(() => {
    return {
      operations: {
        "Total Loads": loads.length,
        "Open Loads": loads.filter((load) => load.status === "open").length,
        "Assigned Loads": loads.filter((load) => !!load.driverId).length,
      },
      drivers: {
        "Total Drivers": drivers.length,
        "Active Drivers": drivers.filter((driver) => driver.status === "active").length,
        "Inactive Drivers": drivers.filter((driver) => driver.status === "inactive").length,
      },
    };
  }, [drivers, loads]);

  const rows = reportType === "drivers" ? summary.drivers : summary.operations;

  return (
    <div className="space-y-6 p-6">
      <div>
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Dadson FleetOps</div>
        <h1 className="mt-2 text-2xl font-semibold text-slate-100">Reporting</h1>
        <p className="mt-2 text-sm text-slate-400">Operator-facing report staging page using your real Firebase data.</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Report Type</label>
            <select value={reportType} onChange={(event) => setReportType(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 md:max-w-sm">
              <option value="operations">Operations Summary</option>
              <option value="drivers">Driver Summary</option>
            </select>
          </div>
          <button className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-900">Export flow next</button>
        </div>

        <div className="mt-4 space-y-2">
          {Object.entries(rows).map(([label, value]) => (
            <SummaryRow key={label} label={label} value={value} />
          ))}
        </div>
      </div>
    </div>
  );
}
