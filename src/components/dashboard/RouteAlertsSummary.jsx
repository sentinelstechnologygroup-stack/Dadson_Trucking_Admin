import { AlertTriangle, TrendingUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function RouteAlertsSummary({ routeData = [] }) {
  const delayedLoads = routeData.filter(r => r.eta_status === "delayed").slice(0, 3);
  const atRiskLoads = routeData.filter(r => r.eta_status === "at_risk").slice(0, 2);

  const allAlerts = [
    ...delayedLoads.map(r => ({
      type: "delayed",
      load: r,
      message: `Load ${r.load_number} is ${r.delay_minutes}m late`,
    })),
    ...atRiskLoads.map(r => ({
      type: "at_risk",
      load: r,
      message: `Load ${r.load_number} at risk of delay`,
    })),
  ];

  if (allAlerts.length === 0) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
      <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-600" />
        Route Alerts ({allAlerts.length})
      </h3>

      <div className="space-y-2">
        {allAlerts.map((alert, idx) => (
          <div
            key={idx}
            className={`p-2.5 rounded-lg text-xs border ${
              alert.type === "delayed"
                ? "bg-red-50 border-red-100 text-red-700"
                : "bg-amber-50 border-amber-100 text-amber-700"
            }`}
          >
            <p className="font-semibold">{alert.message}</p>
            {alert.load.lane_name && (
              <p className="text-xs opacity-75 mt-0.5">{alert.load.lane_name}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}