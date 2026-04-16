import { MapPin, Calendar, ArrowRight, Clock, AlertTriangle } from "lucide-react";
import { format, isAfter, parseISO, differenceInDays } from "date-fns";

export default function RouteSummary({ load }) {
  const today = new Date();
  const deliveryDate = load.delivery_date ? parseISO(load.delivery_date) : null;
  const pickupDate   = load.pickup_date   ? parseISO(load.pickup_date)   : null;

  const isOverdue = deliveryDate && isAfter(today, deliveryDate) &&
    !["closed","cancelled","delivered","pod_complete"].includes(load.status);

  const daysUntilDelivery = deliveryDate && !isOverdue
    ? differenceInDays(deliveryDate, today)
    : null;

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
        <MapPin className="w-4 h-4 text-slate-400" />
        <h2 className="text-sm font-semibold text-slate-900">Route &amp; Trip Summary</h2>
        {load.miles && <span className="ml-auto text-xs text-slate-400">{load.miles.toLocaleString()} mi</span>}
      </div>

      <div className="p-5 space-y-5">
        {/* Route visual */}
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <StopCard
              type="Pickup"
              address={load.origin_address}
              city={load.origin_city}
              state={load.origin_state}
              date={pickupDate}
              dotColor="bg-blue-500"
            />
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
          <div className="flex-1">
            <StopCard
              type="Delivery"
              address={load.destination_address}
              city={load.destination_city}
              state={load.destination_state}
              date={deliveryDate}
              dotColor={isOverdue ? "bg-red-500" : "bg-emerald-500"}
              overdue={isOverdue}
            />
          </div>
        </div>

        {/* Status callouts */}
        {isOverdue && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
            <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <p className="text-sm font-semibold text-red-700">
              Delivery overdue — expected {format(deliveryDate, "MMM d, yyyy")}
            </p>
          </div>
        )}

        {daysUntilDelivery !== null && daysUntilDelivery <= 1 && daysUntilDelivery >= 0 && (
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5">
            <Clock className="w-4 h-4 text-amber-500 flex-shrink-0" />
            <p className="text-sm font-semibold text-amber-700">
              {daysUntilDelivery === 0 ? "Delivery due today" : "Delivery due tomorrow"}
            </p>
          </div>
        )}

        {/* Special instructions */}
        {load.special_instructions && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Special Instructions</p>
            <p className="text-sm text-slate-700">{load.special_instructions}</p>
          </div>
        )}

        {/* Key metrics row */}
        <div className="grid grid-cols-3 gap-3 pt-1">
          <MetricCell label="Truck #"   value={load.truck_number}   />
          <MetricCell label="Trailer #" value={load.trailer_number} />
          <MetricCell label="Weight"    value={load.weight ? `${Number(load.weight).toLocaleString()} lbs` : null} />
        </div>
      </div>
    </div>
  );
}

function StopCard({ type, address, city, state, date, dotColor, overdue }) {
  return (
    <div className={`border rounded-lg p-3 ${overdue ? "border-red-200 bg-red-50/40" : "border-slate-200 bg-slate-50"}`}>
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className={`w-2 h-2 rounded-full ${dotColor} flex-shrink-0`} />
        <span className={`text-xs font-bold uppercase tracking-wider ${overdue ? "text-red-600" : "text-slate-500"}`}>{type}</span>
      </div>
      {(city || state) ? (
        <p className="text-sm font-semibold text-slate-800">{city}{city && state ? ", " : ""}{state}</p>
      ) : (
        <p className="text-sm text-slate-400 italic">Not specified</p>
      )}
      {address && <p className="text-xs text-slate-500 mt-0.5 truncate">{address}</p>}
      {date && (
        <div className="flex items-center gap-1 mt-1.5">
          <Calendar className="w-3 h-3 text-slate-400" />
          <span className={`text-xs font-medium ${overdue ? "text-red-600 font-semibold" : "text-slate-500"}`}>
            {format(date, "MMM d, yyyy")}
          </span>
        </div>
      )}
    </div>
  );
}

function MetricCell({ label, value }) {
  return (
    <div className="text-center">
      <p className="text-xs text-slate-400 mb-0.5">{label}</p>
      <p className={`text-sm font-semibold font-mono ${value ? "text-slate-800" : "text-slate-300"}`}>{value || "—"}</p>
    </div>
  );
}