// src/pages/CompanyOnboarding.jsx
import FeaturePageShell from "@/components/platform/FeaturePageShell";
import { companyRepo } from "@/services/platformGateway";

function CompanyOnboardingPanel() {
  return (
    <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-950 p-5">
      <h2 className="text-lg font-semibold text-slate-100">Company Onboarding</h2>
      <p className="mt-1 text-sm text-slate-400">Front-end onboarding form for future multi-company setup.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" placeholder="Company Name" />
        <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" placeholder="DOT / MC Number" />
        <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" placeholder="Primary Contact" />
        <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" placeholder="Dispatch Email" />
      </div>
      <button className="mt-4 rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-900">Save onboarding profile next</button>
    </div>
  );
}

export default function CompanyOnboarding() {
  return (
    <FeaturePageShell
      title="Company Onboarding"
      description="Operator setup for company identity, compliance anchors, and dispatch defaults."
      repo={companyRepo}
      blockedItems={["Company profile persistence", "Primary onboarding checklist", "Company-level defaults", "Multi-company routing"]}
      extra={<CompanyOnboardingPanel />}
    />
  );
}
