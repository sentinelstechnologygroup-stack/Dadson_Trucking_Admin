import { Package, FileText, PenLine, CheckCircle2, AlertTriangle, Truck, ArrowRight } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";
import { useNavigate } from "react-router-dom";

function getActivityEvents(loads, documents) {
  const events = [];

  // Document upload events
  documents.forEach(doc => {
    const typeLabel = { bol: "BOL", pod: "POD", photo: "Photo", signature: "Signature", other: "Document" }[doc.type] || "Document";
    events.push({
      id: `doc-${doc.id}`,
      icon: FileText,
      iconColor: "text-blue-500",
      bg: "bg-blue-50",
      text: `${typeLabel} uploaded for load #${doc.load_number || doc.load_id?.slice(0,8)}`,
      sub: doc.driver_name || "Unknown driver",
      time: doc.created_date,
    });
  });

  // Load status events
  loads.forEach(load => {
    if (load.status === "delivered") {
      events.push({
        id: `load-delivered-${load.id}`,
        icon: CheckCircle2,
        iconColor: "text-emerald-500",
        bg: "bg-emerald-50",
        text: `Delivery completed — #${load.load_number}`,
        sub: `${load.destination_city}, ${load.destination_state} · ${load.driver_name || ""}`,
        time: load.updated_date,
      });
    } else if (load.status === "in_transit") {
      events.push({
        id: `load-transit-${load.id}`,
        icon: Truck,
        iconColor: "text-amber-500",
        bg: "bg-amber-50",
        text: `Load #${load.load_number} picked up and in transit`,
        sub: `${load.origin_city}, ${load.origin_state} → ${load.destination_city}, ${load.destination_state}`,
        time: load.updated_date,
      });
    } else if (load.status === "at_pickup") {
      events.push({
        id: `load-pickup-${load.id}`,
        icon: Package,
        iconColor: "text-violet-500",
        bg: "bg-violet-50",
        text: `${load.driver_name || "Driver"} checked in at pickup`,
        sub: `Load #${load.load_number} · ${load.origin_city}, ${load.origin_state}`,
        time: load.updated_date,
      });
    } else if (load.status === "exception") {
      events.push({
        id: `load-exception-${load.id}`,
        icon: AlertTriangle,
        iconColor: "text-red-500",
        bg: "bg-red-50",
        text: `Exception reported on load #${load.load_number}`,
        sub: load.driver_name || "Unknown driver",
        time: load.updated_date,
      });
    }
  });

  return events
    .filter(e => e.time)
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .slice(0, 8);
}

export default function RecentActivity({ loads = [], documents = [] }) {
  const navigate = useNavigate();
  const events = getActivityEvents(loads, documents);

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
        <h2 className="text-sm font-semibold text-slate-900">Recent Driver Activity</h2>
        <button onClick={() => navigate("/Loads")} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium cursor-pointer">
          View Loads <ArrowRight className="w-3 h-3" />
        </button>
      </div>
      <div className="divide-y divide-slate-50">
        {events.length === 0 ? (
          <div className="py-10 text-center">
            <Truck className="w-10 h-10 text-slate-200 mx-auto mb-2" />
            <p className="text-sm text-slate-400">No recent activity</p>
          </div>
        ) : events.map(event => {
          const Icon = event.icon;
          return (
            <div key={event.id} className="flex items-start gap-3 px-5 py-3 hover:bg-slate-50/60 transition-colors">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${event.bg}`}>
                <Icon className={`w-3.5 h-3.5 ${event.iconColor}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-800 font-medium leading-snug">{event.text}</p>
                {event.sub && <p className="text-xs text-slate-500 mt-0.5 truncate">{event.sub}</p>}
              </div>
              <span className="text-xs text-slate-400 flex-shrink-0 whitespace-nowrap mt-0.5">
                {event.time ? formatDistanceToNow(new Date(event.time), { addSuffix: true }) : "—"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}