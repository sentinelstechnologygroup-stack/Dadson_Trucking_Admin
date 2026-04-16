// src/components/loads/AddLoadModal.jsx
import { useMemo, useState } from "react";
import { loadsRepository } from "@/repositories";

export default function AddLoadModal({ drivers = [], onClose, onCreated }) {
  const [form, setForm] = useState({
    loadNumber: "",
    origin: "",
    destination: "",
    status: "open",
    driverId: "",
  });
  const [loading, setLoading] = useState(false);

  const driverOptions = useMemo(() => {
    return drivers.map((driver) => ({
      value: driver.id,
      label: `${driver.firstName || ""} ${driver.lastName || ""}`.trim() || "Unnamed Driver",
    }));
  }, [drivers]);

  function handleChange(event) {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await loadsRepository.create({
        ...form,
        driverId: form.driverId || null,
      });
      await onCreated();
      onClose();
    } catch (error) {
      console.error("Failed to create load:", error);
      window.alert("Failed to create load");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl">
        <h2 className="text-xl font-semibold text-slate-100">Add Load</h2>
        <p className="mt-1 text-sm text-slate-400">Create a new shipment record using an admin-friendly form.</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Load Number</label>
              <input name="loadNumber" value={form.loadNumber} onChange={handleChange} required className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" placeholder="LD-1001" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100">
                <option value="open">Open</option>
                <option value="assigned">Assigned</option>
                <option value="in_transit">In Transit</option>
                <option value="delivered">Delivered</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Origin</label>
              <input name="origin" value={form.origin} onChange={handleChange} required className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" placeholder="Houston, TX" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Destination</label>
              <input name="destination" value={form.destination} onChange={handleChange} required className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100" placeholder="Dallas, TX" />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Assign Driver (optional)</label>
            <select name="driverId" value={form.driverId} onChange={handleChange} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100">
              <option value="">Unassigned</option>
              {driverOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-slate-700 px-4 py-2 text-slate-300 hover:bg-slate-900">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 rounded-xl bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-500 disabled:opacity-60">{loading ? "Saving..." : "Create Load"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
