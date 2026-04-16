import { MapPin, Clock, AlertTriangle, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import {
  formatTravelTime,
  getETAStatus,
  calculateDelayMinutes,
  getETAStatusColor,
  getETAStatusLabel,
} from "./routeIntelligenceUtils";

export default function RouteIntelligenceBlock({ load, routeIntelligence }) {
  if (!load) return null;

  const route = routeIntelligence || {};
  
  // Fallback calculations if no route intelligence data
  const distance = route.planned_distance || load.miles || 0;
  const planedDeliveryTime = route.planned_delivery_time || load.delivery_date;
  const currentETA = route.current_eta || planedDeliveryTime;
  const routeProgress = route.route_progress || 0;

  const etaStatus = getETAStatus(planedDeliveryTime, currentETA);
  const delayMinutes = calculateDelayMinutes(planedDeliveryTime, currentETA);
  const statusColor = getETAStatusColor(etaStatus);
  const statusLabel = getETAStatusLabel(etaStatus);

  return (
    <div className={`border rounded-lg p-4 space-y-4 ${statusColor.border} ${statusColor.bg}`}>
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Route Intelligence
          </h3>
        </div>
        <div className="text-right">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${statusColor.text} ${statusColor.bg} border ${statusColor.border}`}>
            <span className={`w-2 h-2 rounded-full ${statusColor.dot}`} />
            {statusLabel}
          </span>
        </div>
      </div>

      {/* Route info grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Origin */}
        <div className="text-sm">
          <p className="text-xs text-slate-500 font-semibold mb-0.5">PICKUP</p>
          <p className="text-slate-900 font-semibold">
            {load.origin_city && load.origin_state
              ? `${load.origin_city}, ${load.origin_state}`
              : "—"}
          </p>
          {load.pickup_date && (
            <p className="text-xs text-slate-600 mt-0.5">{format(new Date(load.pickup_date), "MMM d, yyyy h:mm a")}</p>
          )}
        </div>

        {/* Destination */}
        <div className="text-sm">
          <p className="text-xs text-slate-500 font-semibold mb-0.5">DELIVERY</p>
          <p className="text-slate-900 font-semibold">
            {load.destination_city && load.destination_state
              ? `${load.destination_city}, ${load.destination_state}`
              : "—"}
          </p>
          {planedDeliveryTime && (
            <p className="text-xs text-slate-600 mt-0.5">{format(new Date(planedDeliveryTime), "MMM d, yyyy h:mm a")}</p>
          )}
        </div>

        {/* Distance & Time */}
        <div className="text-sm">
          <p className="text-xs text-slate-500 font-semibold mb-0.5">DISTANCE</p>
          <p className="text-slate-900 font-semibold">{distance ? `${distance.toLocaleString()} mi` : "—"}</p>
        </div>

        <div className="text-sm">
          <p className="text-xs text-slate-500 font-semibold mb-0.5">EST. TRAVEL TIME</p>
          <p className="text-slate-900 font-semibold">{route.planned_travel_time ? formatTravelTime(route.planned_travel_time) : "—"}</p>
        </div>
      </div>

      {/* ETA Section */}
      <div className="border-t border-current opacity-20 pt-3 space-y-2">
        <div className="grid grid-cols-2 gap-3">
          <div className="text-sm">
            <p className="text-xs text-slate-500 font-semibold mb-0.5">PLANNED DELIVERY</p>
            <p className="text-slate-900 font-semibold">
              {planedDeliveryTime ? format(new Date(planedDeliveryTime), "h:mm a") : "—"}
            </p>
          </div>

          <div className="text-sm">
            <p className="text-xs text-slate-500 font-semibold mb-0.5">CURRENT ETA</p>
            <p className="text-slate-900 font-semibold flex items-center gap-1">
              {currentETA ? format(new Date(currentETA), "h:mm a") : "—"}
              {delayMinutes > 0 && (
                <span className="text-xs text-red-600 font-bold">(+{delayMinutes}m)</span>
              )}
            </p>
          </div>
        </div>

        {/* Progress */}
        {routeProgress > 0 && (
          <div className="text-sm">
            <p className="text-xs text-slate-500 font-semibold mb-1">ROUTE PROGRESS</p>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${
                  etaStatus === "on_time"
                    ? "bg-emerald-500"
                    : etaStatus === "at_risk"
                    ? "bg-amber-500"
                    : "bg-red-500"
                }`}
                style={{ width: `${Math.min(routeProgress, 100)}%` }}
              />
            </div>
            <p className="text-xs text-slate-600 mt-1">{routeProgress}% complete</p>
          </div>
        )}
      </div>

      {/* Delay Alert */}
      {etaStatus !== "on_time" && delayMinutes > 0 && (
        <div className={`flex items-start gap-2.5 p-3 rounded-lg ${statusColor.bg} border ${statusColor.border}`}>
          <AlertTriangle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${statusColor.text}`} />
          <div className="text-sm">
            <p className={`font-semibold ${statusColor.text}`}>
              {etaStatus === "at_risk" ? "Delay Risk Detected" : "Delivery Delayed"}
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Expected {delayMinutes} minute{delayMinutes !== 1 ? "s" : ""} late
              {route.delay_reason && route.delay_reason !== "none" && ` (${route.delay_reason})`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}