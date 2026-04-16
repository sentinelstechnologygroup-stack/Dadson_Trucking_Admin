// src/pages/Dispatch.jsx
import { useEffect, useMemo, useState } from "react";
import { driversRepository, loadsRepository } from "@/repositories";

function DispatchColumn({ title, items, empty }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
      <h2 className="text-base font-semibold text-slate-100">{title}</h2>
      <div className="mt-3 space-y-2">
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-4 text-sm text-slate-400">{empty}</div>
        ) : (
          items.map((load) => (
            <div key={load.id} className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
              <div className="font-medium text-slate-100">{load.loadNumber || "Unnamed Load"}</div>
              <div className="mt-1 text-sm text-slate-400">{load.origin || "Unknown origin"} → {load.destination || "Unknown destination"}</div>
              <div className="mt-1 text-xs text-slate-500">{load.driverLabel || "Unassigned"}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function DispatchPage() {
  const [drivers, setDrivers] = useState([]);
  const [loads, setLoads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        const [driverData, loadData] = await Promise.all([
          driversRepository.list(),
          loadsRepository.list(),
        ]);
        if (!cancelled) {
          setDrivers(driverData);
          setLoads(loadData);
        }
      } catch (error) {
        console.error("Dispatch load failed:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, []);

  const driverMap = useMemo(() => {
    return new Map(drivers.map((driver) => [driver.id, `${driver.firstName || ""} ${driver.lastName || ""}`.trim() || "Unnamed Driver"]));
  }, [drivers]);

  const normalizedLoads = useMemo(() => {
    return loads.map((load) => ({
      ...load,
      driverLabel: load.driverId ? driverMap.get(load.driverId) : null,
    }));
  }, [driverMap, loads]);

  const openLoads = normalizedLoads.filter((load) => load.status === "open");
  const assignedLoads = normalizedLoads.filter((load) => load.status === "assigned" || (load.driverId && load.status !== "delivered" && load.status !== "closed"));
  const closedLoads = normalizedLoads.filter((load) => ["delivered", "closed"].includes(load.status));

  return (
    <div className="space-y-5 p-6">
      <div>
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Dadson FleetOps</div>
        <h1 className="mt-2 text-2xl font-semibold text-slate-100">Dispatch</h1>
        <p className="mt-2 text-sm text-slate-400">
          Dispatch board built on your real load and driver data instead of placeholder arrays.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4"><div className="text-sm text-slate-400">Drivers Available</div><div className="mt-2 text-2xl font-semibold text-slate-100">{loading ? "—" : drivers.filter((d) => d.status === "active").length}</div></div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4"><div className="text-sm text-slate-400">Open Loads</div><div className="mt-2 text-2xl font-semibold text-slate-100">{loading ? "—" : openLoads.length}</div></div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4"><div className="text-sm text-slate-400">Assigned / Moving</div><div className="mt-2 text-2xl font-semibold text-slate-100">{loading ? "—" : assignedLoads.length}</div></div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <DispatchColumn title="Open / Unassigned" items={openLoads} empty="No open loads waiting for dispatch." />
        <DispatchColumn title="Assigned / Active" items={assignedLoads} empty="No assigned loads in motion." />
        <DispatchColumn title="Delivered / Closed" items={closedLoads} empty="No delivered loads yet." />
      </div>
    </div>
  );
}
