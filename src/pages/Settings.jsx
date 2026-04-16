// src/pages/Settings.jsx
import { useState } from "react";

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Dadson FleetOps</div>
        <h1 className="mt-2 text-2xl font-semibold text-slate-100">Settings</h1>
        <p className="mt-2 text-sm text-slate-400">Operator-friendly settings form for the next layer of backend wiring.</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Company Display Name</label>
            <input className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" defaultValue="Dadson FleetOps" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Default Dispatch Region</label>
            <input className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" defaultValue="Texas" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Operations Email</label>
            <input className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" defaultValue="patrick@sentinelsdesignlab.com" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Default Load Prefix</label>
            <input className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" defaultValue="LD-" />
          </div>
        </div>

        <button className="mt-5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500">Save settings</button>
        {saved ? <div className="mt-3 text-sm text-emerald-400">Settings form captured. Persistence wiring comes next.</div> : null}
      </form>
    </div>
  );
}
