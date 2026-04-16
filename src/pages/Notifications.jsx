// src/pages/Notifications.jsx
import FeaturePageShell from "@/components/platform/FeaturePageShell";
import { notificationsRepo } from "@/services/platformGateway";

function NotificationsPanel() {
  return (
    <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-950 p-5">
      <h2 className="text-lg font-semibold text-slate-100">Notification Preferences</h2>
      <p className="mt-1 text-sm text-slate-400">Operator-friendly notification matrix for future persistence.</p>
      <div className="mt-4 space-y-3">
        {["Load assignment alerts", "Missing document alerts", "Exception alerts", "Maintenance reminders"].map((label) => (
          <label key={label} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-slate-200">
            <span>{label}</span>
            <input type="checkbox" defaultChecked className="h-4 w-4" />
          </label>
        ))}
      </div>
    </div>
  );
}

export default function Notifications() {
  return (
    <FeaturePageShell
      title="Notifications"
      description="Alert routing, operator notifications, and future channel preferences."
      repo={notificationsRepo}
      blockedItems={["Notification persistence", "Alert routing", "Channel delivery", "Escalation logic"]}
      extra={<NotificationsPanel />}
    />
  );
}
