import { useState } from "react";
import { Save } from "lucide-react";

export default function ComplianceRequirementsTab({ settings, onSave, saving, saved }) {
  const [form, setForm] = useState({
    compliance_require_cdl: settings.compliance_require_cdl !== false,
    compliance_require_medical_cert: settings.compliance_require_medical_cert !== false,
    compliance_require_background_check: settings.compliance_require_background_check !== false,
    compliance_require_drug_test: settings.compliance_require_drug_test !== false,
    compliance_mvr_refresh_days: settings.compliance_mvr_refresh_days || 365,
    compliance_safe_harbor_enabled: settings.compliance_safe_harbor_enabled || false,
  });

  const handleToggle = (field) => {
    setForm(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    onSave(form);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-4">Compliance Requirements</h2>
        
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <p className="text-sm text-slate-600 mb-4">Configure mandatory compliance documents for all drivers</p>

          {/* Document requirements */}
          <div className="space-y-3 pb-5 border-b border-slate-100">
            {[
              { field: "compliance_require_cdl", label: "CDL License Verification", desc: "Commercial Driver's License" },
              { field: "compliance_require_medical_cert", label: "Medical Certificate", desc: "DOT medical certificate" },
              { field: "compliance_require_background_check", label: "Background Check", desc: "Criminal background verification" },
              { field: "compliance_require_drug_test", label: "Drug Screening", desc: "Pre-employment drug test" },
            ].map(({ field, label, desc }) => (
              <div key={field} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{label}</p>
                  <p className="text-xs text-slate-500">{desc}</p>
                </div>
                <button
                  onClick={() => handleToggle(field)}
                  className={`w-9 h-5 rounded-full relative transition-colors flex-shrink-0 ${form[field] ? "bg-emerald-600" : "bg-slate-300"}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form[field] ? "translate-x-[18px]" : "translate-x-0.5"}`} />
                </button>
              </div>
            ))}
          </div>

          {/* MVR refresh */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">Motor Vehicle Record Refresh</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="30"
                max="730"
                step="30"
                value={form.compliance_mvr_refresh_days}
                onChange={e => handleChange("compliance_mvr_refresh_days", parseInt(e.target.value))}
                className="w-24 h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
              />
              <span className="text-sm text-slate-600">days</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">How often to re-verify motor vehicle records</p>
          </div>

          {/* FMCSA SafeHarbor */}
          <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-100 rounded-lg">
            <div>
              <p className="text-sm font-semibold text-slate-800">FMCSA SafeHarbor Program</p>
              <p className="text-xs text-slate-500 mt-0.5">Enable FMCSA SafeHarbor crash course requirements</p>
            </div>
            <button
              onClick={() => handleToggle("compliance_safe_harbor_enabled")}
              className={`w-10 h-[22px] rounded-full relative transition-colors flex-shrink-0 ${form.compliance_safe_harbor_enabled ? "bg-blue-600" : "bg-slate-300"}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.compliance_safe_harbor_enabled ? "translate-x-[22px]" : "translate-x-0.5"}`} />
            </button>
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