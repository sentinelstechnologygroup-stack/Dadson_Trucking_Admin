import { useState } from "react";
import { Save, CheckCircle2, Info } from "lucide-react";

const DEFAULT_SETTINGS = {
  // Required documents
  req_bol: true,
  req_pod: true,
  req_driver_sig: true,
  req_receiver_sig: true,
  // Settlement thresholds
  settlement_auto_approve: false,
  settlement_review_days: 3,
  settlement_min_docs: true,
  // Notification preferences
  notif_new_doc: true,
  notif_missing_doc: true,
  notif_exception: true,
  notif_settlement_block: true,
  notif_delivery_complete: true,
  notif_critical_only: false,
  // Review workflow
  doc_review_required: true,
  auto_flag_missing_sig: true,
  escalation_after_hours: 48,
  // Overdue thresholds
  overdue_warning_hours: 24,
  critical_overdue_hours: 72,
};

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`w-10 h-5.5 h-[22px] rounded-full relative transition-colors flex-shrink-0 ${checked ? "bg-blue-600" : "bg-slate-300"}`}
    >
      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? "translate-x-[22px]" : "translate-x-0.5"}`} />
    </button>
  );
}

function SettingRow({ label, description, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-slate-100 last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800">{label}</p>
        {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
      </div>
      <div className="flex-shrink-0 mt-0.5">{children}</div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
        <h3 className="text-sm font-bold text-slate-700">{title}</h3>
      </div>
      <div className="px-4">{children}</div>
    </div>
  );
}

export default function OperationalSettingsTab() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (key, val) => setSettings(p => ({ ...p, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 500));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="text-base font-bold text-slate-900">Operational Settings</h2>
        <p className="text-xs text-slate-500 mt-0.5">Configure document rules, settlement thresholds, and workflow behavior</p>
      </div>

      {/* Required Documents */}
      <Section title="Required Document Rules">
        <SettingRow label="Bill of Lading (BOL)" description="Required before load moves to In Transit">
          <Toggle checked={settings.req_bol} onChange={v => set("req_bol", v)} />
        </SettingRow>
        <SettingRow label="Proof of Delivery (POD)" description="Required to mark load as delivered">
          <Toggle checked={settings.req_pod} onChange={v => set("req_pod", v)} />
        </SettingRow>
        <SettingRow label="Driver Signature" description="Required on all BOL documents">
          <Toggle checked={settings.req_driver_sig} onChange={v => set("req_driver_sig", v)} />
        </SettingRow>
        <SettingRow label="Receiver Signature" description="Required for settlement readiness">
          <Toggle checked={settings.req_receiver_sig} onChange={v => set("req_receiver_sig", v)} />
        </SettingRow>
      </Section>

      {/* Settlement thresholds */}
      <Section title="Settlement Readiness">
        <SettingRow label="Require all documents before settlement" description="Block settlement if any required doc is missing">
          <Toggle checked={settings.settlement_min_docs} onChange={v => set("settlement_min_docs", v)} />
        </SettingRow>
        <SettingRow label="Auto-approve clean settlements" description="Skip manual review if all conditions are met">
          <Toggle checked={settings.settlement_auto_approve} onChange={v => set("settlement_auto_approve", v)} />
        </SettingRow>
        <SettingRow label="Days before settlement review" description="Days after delivery before settlement is eligible">
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              max={30}
              value={settings.settlement_review_days}
              onChange={e => set("settlement_review_days", Number(e.target.value))}
              className="w-16 h-8 px-2 text-center border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
            />
            <span className="text-xs text-slate-400">days</span>
          </div>
        </SettingRow>
      </Section>

      {/* Notification preferences */}
      <Section title="Alert & Notification Preferences">
        <SettingRow label="New document uploaded">
          <Toggle checked={settings.notif_new_doc} onChange={v => set("notif_new_doc", v)} />
        </SettingRow>
        <SettingRow label="Missing paperwork alert">
          <Toggle checked={settings.notif_missing_doc} onChange={v => set("notif_missing_doc", v)} />
        </SettingRow>
        <SettingRow label="Exception / issue flagged">
          <Toggle checked={settings.notif_exception} onChange={v => set("notif_exception", v)} />
        </SettingRow>
        <SettingRow label="Settlement blockers">
          <Toggle checked={settings.notif_settlement_block} onChange={v => set("notif_settlement_block", v)} />
        </SettingRow>
        <SettingRow label="Delivery completion notices">
          <Toggle checked={settings.notif_delivery_complete} onChange={v => set("notif_delivery_complete", v)} />
        </SettingRow>
        <SettingRow label="Critical alerts only" description="Suppress non-critical notifications">
          <Toggle checked={settings.notif_critical_only} onChange={v => set("notif_critical_only", v)} />
        </SettingRow>
      </Section>

      {/* Review workflow */}
      <Section title="Review Workflow">
        <SettingRow label="Document review required" description="All uploaded docs must be approved before proceeding">
          <Toggle checked={settings.doc_review_required} onChange={v => set("doc_review_required", v)} />
        </SettingRow>
        <SettingRow label="Auto-flag missing signatures" description="Automatically create issues for unsigned documents">
          <Toggle checked={settings.auto_flag_missing_sig} onChange={v => set("auto_flag_missing_sig", v)} />
        </SettingRow>
        <SettingRow label="Escalate issues after (hours)" description="Automatically escalate unresolved open issues">
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              max={168}
              step={12}
              value={settings.escalation_after_hours}
              onChange={e => set("escalation_after_hours", Number(e.target.value))}
              className="w-16 h-8 px-2 text-center border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
            />
            <span className="text-xs text-slate-400">hrs</span>
          </div>
        </SettingRow>
        <SettingRow label="Overdue warning threshold (hours)">
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              max={168}
              step={12}
              value={settings.overdue_warning_hours}
              onChange={e => set("overdue_warning_hours", Number(e.target.value))}
              className="w-16 h-8 px-2 text-center border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
            />
            <span className="text-xs text-slate-400">hrs</span>
          </div>
        </SettingRow>
      </Section>

      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 h-9 px-5 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-semibold rounded-md transition-colors"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving…" : "Save Settings"}
        </button>
        {saved && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
            <CheckCircle2 className="w-4 h-4" /> Settings saved
          </span>
        )}
      </div>

      <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
        <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
        <span>These settings control workflow behavior across the dashboard. Changes take effect immediately on new actions.</span>
      </div>
    </div>
  );
}