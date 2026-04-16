import { useState } from "react";
import { Save } from "lucide-react";

export default function DispatchPreferencesTab({ settings, onSave, saving, saved }) {
  const [form, setForm] = useState({
    dispatch_auto_assignment: settings.dispatch_auto_assignment || false,
    dispatch_notification_method: settings.dispatch_notification_method || "email",
    dispatch_max_concurrent_loads: settings.dispatch_max_concurrent_loads || 1,
  });

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleToggle = (field) => {
    setForm(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = () => {
    onSave(form);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-4">Dispatch Preferences</h2>
        
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          {/* Auto-assignment toggle */}
          <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-lg">
            <div>
              <p className="text-sm font-semibold text-slate-800">Automatic Load Assignment</p>
              <p className="text-xs text-slate-500 mt-0.5">Automatically assign loads to available drivers</p>
            </div>
            <button
              onClick={() => handleToggle("dispatch_auto_assignment")}
              className={`w-10 h-[22px] rounded-full relative transition-colors flex-shrink-0 ${form.dispatch_auto_assignment ? "bg-blue-600" : "bg-slate-300"}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.dispatch_auto_assignment ? "translate-x-[22px]" : "translate-x-0.5"}`} />
            </button>
          </div>

          {/* Notification method */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">Driver Notification Method</label>
            <select
              value={form.dispatch_notification_method}
              onChange={e => handleChange("dispatch_notification_method", e.target.value)}
              className="w-full h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
            >
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="both">Email & SMS</option>
              <option value="none">None</option>
            </select>
            <p className="text-xs text-slate-500 mt-1">How drivers are notified of new load assignments</p>
          </div>

          {/* Max concurrent loads */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">Maximum Concurrent Loads per Driver</label>
            <input
              type="number"
              min="1"
              max="10"
              value={form.dispatch_max_concurrent_loads}
              onChange={e => handleChange("dispatch_max_concurrent_loads", parseInt(e.target.value))}
              className="w-24 h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
            />
            <p className="text-xs text-slate-500 mt-1">Maximum number of active loads a driver can handle</p>
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={saving}
        className="flex items-center gap-2 h-9 px-4 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-semibold rounded-md transition-colors"
      >
        <Save className="w-4 h-4" />
        {saving ? "Saving…" : saved ? "Saved!" : "Save Changes"}
      </button>
    </div>
  );
}