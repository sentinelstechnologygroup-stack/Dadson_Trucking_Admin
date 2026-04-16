// src/pages/Maintenance.jsx
import FeaturePageShell from "@/components/platform/FeaturePageShell";
import { maintenanceRepo } from "@/services/platformGateway";

function MaintenanceIntake() {
  return (
    <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-950 p-5">
      <h2 className="text-lg font-semibold text-slate-100">Maintenance Intake</h2>
      <p className="mt-1 text-sm text-slate-400">Create service requests from an operator-friendly form instead of raw records.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" placeholder="Vehicle / Unit Number" />
        <select className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"><option>Preventive Maintenance</option><option>Repair</option><option>Tire Service</option></select>
        <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" placeholder="Due Date" />
      </div>
      <textarea rows={4} className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" placeholder="Describe the issue or service required..." />
      <button className="mt-4 rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-900">Save maintenance request next</button>
    </div>
  );
}

export default function MaintenancePage() {
  return (
    <FeaturePageShell
      title="Maintenance"
      description="Vehicle service planning, repair requests, maintenance history, and scheduling."
      repo={maintenanceRepo}
      blockedItems={["Vehicle registry", "Service event history", "Maintenance scheduling rules", "Maintenance alerts"]}
      extra={<MaintenanceIntake />}
    />
  );
}
