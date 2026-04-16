// src/pages/Analytics.jsx
import { useEffect, useMemo, useState } from "react";
import { driversRepository, loadsRepository } from "@/repositories";

function AnalyticsCard({ label, value, helper }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
      <div className="text-sm text-slate-400">{label}</div>
      <div className="mt-2 text-3xl font-semibold text-slate-100">{value}</div>
      <div className="mt-2 text-xs text-slate-500">{helper}</div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [drivers, setDrivers] = useState([]);
  const [loads, setLoads] = useState([]);

  useEffect(() => {
    Promise.all([driversRepository.list(), loadsRepository.list()])
      .then(([driverData, loadData]) => {
        setDrivers(driverData);
        setLoads(loadData);
      })
      .catch((error) => console.error("Analytics load failed:", error));
  }, []);

  const metrics = useMemo(() => {
    const active = loads.filter((load) => ["open", "assigned", "in_transit"].includes(load.status)).length;
    const delivered = loads.filter((load) => ["delivered", "closed"].includes(load.status)).length;
    const utilization = drivers.length === 0 ? 0 : Math.round((loads.filter((load) => !!load.driverId).length / drivers.length) * 100);
    return { active, delivered, utilization };
  }, [drivers, loads]);

  return (
    <div className="space-y-6 p-6">
      <div>
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Dadson FleetOps</div>
        <h1 className="mt-2 text-2xl font-semibold text-slate-100">Analytics</h1>
        <p className="mt-2 text-sm text-slate-400">Live rollups based on current Drivers and Loads records.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <AnalyticsCard label="Drivers on File" value={drivers.length} helper="Current driver records in Firebase" />
        <AnalyticsCard label="Active Loads" value={metrics.active} helper="Open, assigned, or in-transit loads" />
        <AnalyticsCard label="Driver Utilization" value={`${metrics.utilization}%`} helper="Loads with driver assignments compared against total drivers" />
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 text-sm text-slate-400">
        Analytics is now safe to expand because it is reading from your canonical repositories instead of mock arrays.
      </div>
    </div>
  );
}
