import { useState } from "react";
import { Save, X } from "lucide-react";

export default function NotificationPreferencesTab({ settings, onSave, saving, saved }) {
  const [form, setForm] = useState({
    notification_load_created: settings.notification_load_created !== false,
    notification_load_status_change: settings.notification_load_status_change !== false,
    notification_document_uploaded: settings.notification_document_uploaded !== false,
    notification_issue_flagged: settings.notification_issue_flagged !== false,
    notification_settlement_ready: settings.notification_settlement_ready !== false,
    notification_compliance_expiring: settings.notification_compliance_expiring !== false,
    notification_email_recipients: settings.notification_email_recipients || [],
  });

  const [newEmail, setNewEmail] = useState("");

  const handleToggle = (field) => {
    setForm(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleAddEmail = () => {
    if (newEmail && !form.notification_email_recipients.includes(newEmail)) {
      setForm(prev => ({
        ...prev,
        notification_email_recipients: [...prev.notification_email_recipients, newEmail],
      }));
      setNewEmail("");
    }
  };

  const handleRemoveEmail = (email) => {
    setForm(prev => ({
      ...prev,
      notification_email_recipients: prev.notification_email_recipients.filter(e => e !== email),
    }));
  };

  const handleSubmit = () => {
    onSave(form);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-4">Notification Preferences</h2>
        
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
          {/* Event notifications */}
          <div>
            <p className="text-sm font-semibold text-slate-800 mb-4">Event Notifications</p>
            <div className="space-y-3">
              {[
                { field: "notification_load_created", label: "New Load Created" },
                { field: "notification_load_status_change", label: "Load Status Changed" },
                { field: "notification_document_uploaded", label: "Document Uploaded" },
                { field: "notification_issue_flagged", label: "Issue/Exception Flagged" },
                { field: "notification_settlement_ready", label: "Settlement Ready for Approval" },
                { field: "notification_compliance_expiring", label: "Compliance Documents Expiring" },
              ].map(({ field, label }) => (
                <div key={field} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded">
                  <p className="text-sm font-medium text-slate-800">{label}</p>
                  <button
                    onClick={() => handleToggle(field)}
                    className={`w-9 h-5 rounded-full relative transition-colors flex-shrink-0 ${form[field] ? "bg-emerald-600" : "bg-slate-300"}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form[field] ? "translate-x-[18px]" : "translate-x-0.5"}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Email recipients */}
          <div className="border-t border-slate-100 pt-6">
            <p className="text-sm font-semibold text-slate-800 mb-3">Notification Email Recipients</p>
            <div className="flex gap-2 mb-3">
              <input
                type="email"
                value={newEmail}
                onChange={e => setNewEmail(e.target.value)}
                onKeyPress={e => e.key === "Enter" && handleAddEmail()}
                placeholder="Enter email address"
                className="flex-1 h-9 px-3 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-400"
              />
              <button
                onClick={handleAddEmail}
                className="h-9 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-md transition-colors"
              >
                Add
              </button>
            </div>

            {form.notification_email_recipients.length > 0 ? (
              <div className="space-y-2">
                {form.notification_email_recipients.map(email => (
                  <div key={email} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded">
                    <span className="text-sm text-slate-700">{email}</span>
                    <button
                      onClick={() => handleRemoveEmail(email)}
                      className="p-1 hover:bg-red-100 text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 p-3 bg-slate-50 rounded border border-slate-100">No email recipients configured</p>
            )}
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