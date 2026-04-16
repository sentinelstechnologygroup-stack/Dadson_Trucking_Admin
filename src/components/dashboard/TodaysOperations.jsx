import { Truck, MapPin, Clock, AlertTriangle, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import StatusBadge from "@/components/admin/StatusBadge";
import { format, isToday, parseISO } from "date-fns";

function LoadRow({ load }) {
  const isUrgent = load.status === "at_delivery" || load.status === "exception";
  return (
    <div className={`flex items-center gap-3 py-2.5 px-3 rounded-lg ${isUrgent ? "bg-red-50 border border-red-100" : "hover:bg-slate-50"} transition-colors cursor-pointer`}>
      <StatusBadge status={load.status} showDot={false} />
      <span className="text-sm font-mono font-semibold text-slate-700 w-20 flex-shrink-0">#{load.load_number}</span>
      <div className="flex-1 min-w-0">
        {load.origin_city && load.destination_city ? (
          <span className="text-sm text-slate-600 truncate flex items-center gap-1">
            <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
            {load.origin_city}, {load.origin_state}
            <span className="text-slate-400 mx-1">→</span>
            {load.destination_city}, {load.destination_state}
          </span>
        ) : <span className="text-sm text-slate-400">No route set</span>}
      </div>
      <span className="text-xs text-slate-500 flex-shrink-0 hidden sm:block">{load.driver_name || "Unassigned"}</span>
      {load.delivery_date && (
        <span className={`text-xs flex-shrink-0 font-medium ${isUrgent ? "text-red-600" : "text-slate-500"}`}>
          {format(parseISO(load.delivery_date), "MMM d")}
        </span>
      )}
    </div>
  );
}

export default function TodaysOperations({ loads = [] }) {
  const navigate = useNavigate();
  const today = new Date().toISOString().split("T")[0];

  const inTransit    = loads.filter(l => l.status === "in_transit");
  const atDelivery   = loads.filter(l => l.status === "at_delivery");
  const exceptions   = loads.filter(l => l.status === "exception");
  const dueToday     = loads.filter(l => l.delivery_date === today && !["closed","pod_complete","cancelled"].includes(l.status));

  const sections = [
    { label: "Currently In Transit", accent: "text-amber-700 bg-amber-50 border-amber-200", items: inTransit, icon: Truck },
    { label: "At Delivery", accent: "text-violet-700 bg-violet-50 border-violet-200", items: atDelivery, icon: MapPin },
    { label: "Due Today", accent: "text-blue-700 bg-blue-50 border-blue-200", items: dueToday, icon: Clock },
    { label: "Exceptions / Delayed", accent: "text-red-700 bg-red-50 border-red-200", items: exceptions, icon: AlertTriangle },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Today's Operations</h2>
          <p className="text-xs text-slate-500 mt-0.5">{format(new Date(), "EEEE, MMMM d")}</p>
        </div>
        <button onClick={() => navigate("/Loads")} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium cursor-pointer">
          All Loads <ArrowRight className="w-3 h-3" />
        </button>
      </div>
      <div className="p-4 space-y-4">
        {sections.map(({ label, accent, items, icon: Icon }) => (
          <div key={label}>
            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border mb-2 ${accent}`}>
              <Icon className="w-3 h-3" />
              {label}
              <span className="ml-1 font-bold">{items.length}</span>
            </div>
            {items.length === 0 ? (
              <p className="text-xs text-slate-400 px-2 pb-1">None right now</p>
            ) : (
              <div className="space-y-1">
                {items.slice(0, 4).map(load => <LoadRow key={load.id} load={load} />)}
                {items.length > 4 && (
                  <button onClick={() => navigate("/Loads")} className="text-xs text-blue-600 hover:text-blue-800 px-3 py-1 font-medium cursor-pointer">
                    +{items.length - 4} more
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}