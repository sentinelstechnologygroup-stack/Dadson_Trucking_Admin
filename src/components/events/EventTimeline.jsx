import { format } from "date-fns";
import { getEventTypeColor, getEventTypeIcon, EVENT_TYPE_LABELS } from "./eventQueryHelper";

export default function EventTimeline({ events = [], compact = false }) {
  if (!events || events.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm text-slate-400">No activity recorded</p>
      </div>
    );
  }

  // Sort by timestamp descending
  const sorted = [...events].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return (
    <div className={`space-y-${compact ? "2" : "3"}`}>
      {sorted.map((event, index) => {
        const color = getEventTypeColor(event.event_type);
        const icon = getEventTypeIcon(event.event_type);
        const label = EVENT_TYPE_LABELS[event.event_type] || event.event_type;
        const timestamp = new Date(event.timestamp);

        const colorMap = {
          blue: { dot: "bg-blue-500", bg: "bg-blue-50", text: "text-blue-900" },
          violet: { dot: "bg-violet-500", bg: "bg-violet-50", text: "text-violet-900" },
          amber: { dot: "bg-amber-500", bg: "bg-amber-50", text: "text-amber-900" },
          emerald: { dot: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-900" },
          cyan: { dot: "bg-cyan-500", bg: "bg-cyan-50", text: "text-cyan-900" },
          red: { dot: "bg-red-500", bg: "bg-red-50", text: "text-red-900" },
          orange: { dot: "bg-orange-500", bg: "bg-orange-50", text: "text-orange-900" },
          slate: { dot: "bg-slate-500", bg: "bg-slate-50", text: "text-slate-900" },
        };

        const colors = colorMap[color] || colorMap.slate;

        return (
          <div key={event.id || index} className="flex gap-4">
            {/* Timeline dot */}
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full ${colors.dot} flex items-center justify-center text-white text-sm font-semibold flex-shrink-0`}>
                {icon}
              </div>
              {index < sorted.length - 1 && <div className="w-0.5 h-12 bg-slate-200 mt-2" />}
            </div>

            {/* Event content */}
            <div className={`flex-1 pt-1 ${compact ? "" : "pb-2"}`}>
              <div className={`${colors.bg} rounded-lg p-3`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold ${colors.text}`}>{label}</p>

                    {event.load_number && (
                      <p className="text-xs text-slate-600 mt-0.5">
                        Load #{event.load_number}
                        {event.driver_name && ` • ${event.driver_name}`}
                      </p>
                    )}

                    {event.driver_name && !event.load_number && (
                      <p className="text-xs text-slate-600 mt-0.5">{event.driver_name}</p>
                    )}

                    {event.user_name && (
                      <p className="text-xs text-slate-500 mt-0.5">by {event.user_name}</p>
                    )}

                    {event.details && Object.keys(event.details).length > 0 && (
                      <div className="text-xs text-slate-600 mt-1.5 space-y-0.5">
                        {Object.entries(event.details).map(([key, value]) => {
                          if (key === "changes" && typeof value === "object") {
                            return (
                              <div key={key}>
                                {Object.entries(value).map(([k, v]) => (
                                  <p key={k} className="text-xs">
                                    {k}: {String(v).substring(0, 50)}
                                  </p>
                                ))}
                              </div>
                            );
                          }
                          return (
                            <p key={key}>
                              {key}: {String(value).substring(0, 50)}
                            </p>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="flex-shrink-0 text-right">
                    <p className="text-xs text-slate-500 font-medium">
                      {format(timestamp, "MMM d")}
                    </p>
                    <p className="text-xs text-slate-400">
                      {format(timestamp, "p")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}