// src/components/issues/CreateIssueModal.jsx
import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { createIssue } from "@/repositories/fleetops/issuesRepository";

const CATEGORIES = [
  { v: "missing_documents", l: "Missing Documents" },
  { v: "delivery_dispute", l: "Delivery Dispute" },
  { v: "late_delivery", l: "Late Delivery" },
  { v: "damage_claim", l: "Damage Claim" },
  { v: "driver_issue", l: "Driver Issue" },
  { v: "customer_complaint", l: "Customer Complaint" },
  { v: "other", l: "Other" },
];

const PRIORITIES = [
  { v: "low", l: "Low" },
  { v: "medium", l: "Medium" },
  { v: "high", l: "High" },
  { v: "critical", l: "Critical" },
];

export default function CreateIssueModal({ loads, drivers, onClose, onSaved }) {
  const [form, setForm] = useState({ category: "other", priority: "medium", status: "open" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const selectedLoad = loads.find((load) => load.id === form.loadId);

  async function handleSave() {
    if (!form.loadId) {
      setError("Please select a related load.");
      return;
    }
    if (!form.description?.trim()) {
      setError("Description is required.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await createIssue({
        ...form,
        loadId: form.loadId,
        loadNumber: selectedLoad?.loadNumber,
        driverId: selectedLoad?.driverId || form.driverId,
        driverName: selectedLoad?.driverName || form.driverName,
      });
      onSaved();
    } catch (err) {
      setError(err?.message || "Unable to create issue.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 flex-shrink-0">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <h2 className="text-base font-bold text-slate-900">New Issue / Exception</h2>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
              <X className="w-4 h-4 text-slate-500" />
            </button>
          </div>

          <div className="overflow-y-auto flex-1 p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Related Load *</label>
              <select
                value={form.loadId || ""}
                onChange={(event) => setForm((prev) => ({ ...prev, loadId: event.target.value }))}
                className="w-full h-8 px-2.5 border border-slate-200 rounded-md text-sm text-slate-800 outline-none focus:border-red-400 bg-white"
              >
                <option value="">Select a load…</option>
                {loads.filter((load) => !["draft", "closed", "cancelled"].includes(load.status)).map((load) => (
                  <option key={load.id} value={load.id}>
                    #{load.loadNumber} — {load.driverName || "Unassigned"} ({load.status})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
                  className="w-full h-8 px-2.5 border border-slate-200 rounded-md text-sm text-slate-800 outline-none focus:border-red-400 bg-white"
                >
                  {CATEGORIES.map((category) => (
                    <option key={category.v} value={category.v}>{category.l}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Priority</label>
                <select
                  value={form.priority}
                  onChange={(event) => setForm((prev) => ({ ...prev, priority: event.target.value }))}
                  className="w-full h-8 px-2.5 border border-slate-200 rounded-md text-sm text-slate-800 outline-none focus:border-red-400 bg-white"
                >
                  {PRIORITIES.map((priority) => (
                    <option key={priority.v} value={priority.v}>{priority.l}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Driver Override</label>
              <select
                value={form.driverId || ""}
                onChange={(event) => {
                  const driver = drivers.find((item) => item.id === event.target.value);
                  setForm((prev) => ({
                    ...prev,
                    driverId: event.target.value,
                    driverName: driver?.name || "",
                  }));
                }}
                className="w-full h-8 px-2.5 border border-slate-200 rounded-md text-sm text-slate-800 outline-none focus:border-red-400 bg-white"
              >
                <option value="">Use load driver</option>
                {drivers.map((driver) => (
                  <option key={driver.id} value={driver.id}>{driver.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Description *</label>
              <textarea
                rows={5}
                value={form.description || ""}
                onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm text-slate-800 outline-none focus:border-red-400 resize-none"
                placeholder="Describe the issue or exception..."
              />
            </div>

            {error ? <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">{error}</div> : null}
          </div>

          <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-slate-200 flex-shrink-0">
            <button onClick={onClose} className="h-8 px-3 border border-slate-200 text-slate-600 rounded-md text-sm font-medium hover:bg-slate-50">
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="h-8 px-3 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 disabled:opacity-50"
            >
              {saving ? "Saving…" : "Create Issue"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
