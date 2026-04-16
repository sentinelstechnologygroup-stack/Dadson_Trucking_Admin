// src/pages/Compliance.jsx
import { useEffect, useState } from "react";
import FeaturePageShell from "@/components/platform/FeaturePageShell";
import { complianceRepo } from "@/services/platformGateway";
import { driversRepository } from "@/repositories";

function ComplianceOverview() {
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    driversRepository.list().then(setDrivers).catch((error) => {
      console.error("Compliance driver load failed:", error);
    });
  }, []);

  return (
    <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
        <h2 className="text-lg font-semibold text-slate-100">Driver Compliance Snapshot</h2>
        <p className="mt-1 text-sm text-slate-400">Live list of driver records currently available for compliance expansion.</p>
        <div className="mt-4 space-y-2">
          {drivers.length === 0 ? (
            <div className="text-sm text-slate-400">No drivers available yet.</div>
          ) : (
            drivers.map((driver) => (
              <div key={driver.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
                <span className="text-slate-100">{driver.firstName} {driver.lastName}</span>
                <span className="text-xs uppercase tracking-wide text-slate-400">Record active</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
        <h2 className="text-lg font-semibold text-slate-100">Compliance Setup Form</h2>
        <p className="mt-1 text-sm text-slate-400">Operator-friendly setup panel for requirements that will later persist to Firebase.</p>
        <div className="mt-4 grid gap-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">License Renewal Window (days)</label>
            <input className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" defaultValue="30" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Insurance Expiry Alert (days)</label>
            <input className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" defaultValue="45" />
          </div>
          <button className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-900">Save compliance preferences next</button>
        </div>
      </div>
    </div>
  );
}

export default function CompliancePage() {
  return (
    <FeaturePageShell
      title="Compliance"
      description="Driver and fleet compliance controls, requirement tracking, and alert configuration."
      repo={complianceRepo}
      blockedItems={["Expiry alert engine", "Violation logging", "Compliance document linkage", "Automated compliance dashboard"]}
      extra={<ComplianceOverview />}
    />
  );
}
