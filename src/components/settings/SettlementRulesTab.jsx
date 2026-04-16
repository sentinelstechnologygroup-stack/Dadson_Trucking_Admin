import { useState } from "react";
import { Save } from "lucide-react";

export default function SettlementRulesTab({ settings, onSave, saving, saved }) {
  const [form, setForm] = useState({
    settlement_auto_approval: settings.settlement_auto_approval || false,
    settlement_approval_threshold: settings.settlement_approval_threshold || "",
    settlement_frequency: settings.settlement_frequency || "weekly",
    settlement_hold_days: settings.settlement_hold_days || 0,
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
        <h2 className="text-base font-bold text-slate-900 mb-4">Settlement Rules</h2>
        
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          {/* Auto-approval toggle */}
          <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-lg">
            <div>
              <p className="text-sm font-semibold text-slate-800">Automatic Settlement Approval</p>
              <p className="text-xs text-slate-500 mt-0.5">Auto-approve settlements when all requirements met</p>
            </div>
            <button
              onClick={() => handleToggle("settlement_auto_approval")}
              className={`w-10 h-[22px] rounded-full relative transition-colors flex-shrink-0 ${form.settlement_auto_approval ? "bg-blue-600" : "bg-slate-300"}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.settlement_auto_approval ? "translate-x-[22px]" : "translate-x-0.5"}`} />
            </button>
          </div>

          {/* Approval threshold */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">Manual Approval Threshold</label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600">$</span>
              <input
                type="number"
                min="0"
                step="100"
                value={form.settlement_approval_threshold}
                onChange={e => handleChange("settlement_approval_threshold", parseFloat(e.target.value) || "")}
                placeholder="Leave blank for no threshold"
                className="flex-1 h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">Settlements above this amount require manual approval</p>
          </div>

          {/* Settlement frequency */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">Settlement Frequency</label>
            <select
              value={form.settlement_frequency}
              onChange={e => handleChange("settlement_frequency", e.target.value)}
              className="w-full h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
            >
              <option value="weekly">Weekly</option>
              <option value="biweekly">Bi-weekly</option>
              <option value="monthly">Monthly</option>
            </select>
            <p className="text-xs text-slate-500 mt-1">How often drivers are settled</p>
          </div>

          {/* Settlement hold */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">Settlement Hold Period</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                max="30"
                value={form.settlement_hold_days}
                onChange={e => handleChange("settlement_hold_days", parseInt(e.target.value))}
                className="w-20 h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
              />
              <span className="text-sm text-slate-600">days after delivery</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Days to hold settlement before payment</p>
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