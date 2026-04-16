// src/pages/LoadDetail.jsx
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { driversRepository, loadsRepository } from "@/repositories";

export default function LoadDetail() {
  const { id } = useParams();
  const [load, setLoad] = useState(null);
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const loadData = await loadsRepository.getById(id);
        const driverData = loadData?.driverId ? await driversRepository.getById(loadData.driverId) : null;
        if (!cancelled) {
          setLoad(loadData);
          setDriver(driverData);
        }
      } catch (error) {
        console.error("Load detail failed:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (id) run();
    else setLoading(false);
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="space-y-6 p-6">
      <div>
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Dadson FleetOps</div>
        <h1 className="mt-2 text-2xl font-semibold text-slate-100">Load Detail</h1>
        <p className="mt-2 text-sm text-slate-400">Single-load operator view backed by the canonical loads repository.</p>
      </div>

      {loading ? (
        <div className="text-slate-400">Loading load...</div>
      ) : !load ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950 p-6 text-slate-400">No load found for this route.</div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
            <h2 className="text-lg font-semibold text-slate-100">Load Summary</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div><div className="text-xs uppercase tracking-wide text-slate-500">Load Number</div><div className="mt-1 text-slate-100">{load.loadNumber || "—"}</div></div>
              <div><div className="text-xs uppercase tracking-wide text-slate-500">Status</div><div className="mt-1 text-slate-100 capitalize">{load.status || "—"}</div></div>
              <div><div className="text-xs uppercase tracking-wide text-slate-500">Origin</div><div className="mt-1 text-slate-100">{load.origin || "—"}</div></div>
              <div><div className="text-xs uppercase tracking-wide text-slate-500">Destination</div><div className="mt-1 text-slate-100">{load.destination || "—"}</div></div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
            <h2 className="text-lg font-semibold text-slate-100">Assignment</h2>
            <div className="mt-4 text-sm text-slate-400">Assigned Driver</div>
            <div className="mt-1 text-slate-100">{driver ? `${driver.firstName} ${driver.lastName}` : "Unassigned"}</div>
            <div className="mt-4 rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-4 text-sm text-slate-400">
              Status timeline, documents, issues, and settlement blocks can now be rebuilt on this real data contract.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
