import { useState } from "react";
import { Save } from "lucide-react";

export default function CompanyInfoTab({ settings, onSave, saving, saved }) {
  const [form, setForm] = useState({
    company_name: settings.company_name || "",
    company_address: settings.company_address || "",
    company_city: settings.company_city || "",
    company_state: settings.company_state || "",
    company_zip: settings.company_zip || "",
    phone: settings.phone || "",
    email: settings.email || "",
    dot_number: settings.dot_number || "",
    mc_number: settings.mc_number || "",
  });

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    onSave(form);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-4">Company Information</h2>
        
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Company Name</label>
              <input
                value={form.company_name}
                onChange={e => handleChange("company_name", e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">DOT Number</label>
              <input
                value={form.dot_number}
                onChange={e => handleChange("dot_number", e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">MC Number</label>
              <input
                value={form.mc_number}
                onChange={e => handleChange("mc_number", e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Phone</label>
              <input
                value={form.phone}
                onChange={e => handleChange("phone", e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={e => handleChange("email", e.target.value)}
              className="w-full h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Street Address</label>
            <input
              value={form.company_address}
              onChange={e => handleChange("company_address", e.target.value)}
              className="w-full h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">City</label>
              <input
                value={form.company_city}
                onChange={e => handleChange("company_city", e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">State</label>
              <input
                value={form.company_state}
                onChange={e => handleChange("company_state", e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">ZIP</label>
              <input
                value={form.company_zip}
                onChange={e => handleChange("company_zip", e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
              />
            </div>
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