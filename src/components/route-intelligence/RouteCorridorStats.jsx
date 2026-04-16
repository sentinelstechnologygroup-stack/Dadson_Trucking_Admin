import { TrendingUp, Zap } from "lucide-react";
import { formatTravelTime } from "./routeIntelligenceUtils";

export default function RouteCorridorStats({ corridor }) {
  if (!corridor) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-bold text-slate-900">{corridor.lane_name}</p>
          <p className="text-xs text-slate-500 mt-0.5">Route Corridor Performance</p>
        </div>
        <TrendingUp className="w-4 h-4 text-slate-400" />
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-xs text-slate-500 font-semibold mb-1">COMPLETED LOADS</p>
          <p className="text-slate-900 font-bold text-lg">{corridor.completed_loads || 0}</p>
        </div>

        <div>
          <p className="text-xs text-slate-500 font-semibold mb-1">AVG. TRAVEL TIME</p>
          <p className="text-slate-900 font-bold text-lg">
            {corridor.average_travel_time ? formatTravelTime(corridor.average_travel_time) : "—"}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500 font-semibold mb-1">ON-TIME RATE</p>
          <p className={`font-bold text-lg ${corridor.on_time_percentage >= 90 ? "text-emerald-600" : "text-amber-600"}`}>
            {corridor.on_time_percentage || 0}%
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500 font-semibold mb-1">AVG. DELAY</p>
          <p className="text-slate-900 font-bold text-lg">
            {corridor.average_delay_minutes ? `${corridor.average_delay_minutes}m` : "—"}
          </p>
        </div>
      </div>

      {corridor.average_distance && (
        <div className="pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-600">
            Average distance: <span className="font-semibold">{corridor.average_distance.toLocaleString()} mi</span>
          </p>
        </div>
      )}
    </div>
  );
}