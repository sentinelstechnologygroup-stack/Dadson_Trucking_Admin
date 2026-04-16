// src/pages/CompanySettings.jsx
import FeaturePageShell from "@/components/platform/FeaturePageShell";
import { companyRepo } from "@/services/platformGateway";

function CompanySettingsPanel() {
  return (
    <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-950 p-5">
      <h2 className="text-lg font-semibold text-slate-100">Company Settings</h2>
      <p className="mt-1 text-sm text-slate-400">Front-end settings shell for company defaults and operating rules.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" placeholder="Company Display Name" />
        <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" placeholder="Default Dispatch Region" />
      </div>
      <button className="mt-4 rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-900">Save company settings next</button>
    </div>
  );
}

export default function CompanySettings() {
  return (
    <FeaturePageShell
      title="Company Settings"
      description="Company defaults, operating preferences, and profile settings."
      repo={companyRepo}
      blockedItems={["Company setting persistence", "Org defaults", "Billing profile", "User/company role mapping"]}
      extra={<CompanySettingsPanel />}
    />
  );
}
