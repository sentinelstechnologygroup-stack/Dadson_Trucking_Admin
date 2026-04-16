import { Filter, X } from "lucide-react";
import { format } from "date-fns";

export default function ReportFilters({
  dateRange,
  onDateRangeChange,
  driverId,
  onDriverChange,
  customerId,
  onCustomerChange,
  loadStatus,
  onLoadStatusChange,
  vehicleId,
  onVehicleChange,
  drivers,
  customers,
  vehicles,
}) {
  const hasActiveFilters = driverId || customerId || loadStatus || vehicleId;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-3">
        <Filter className="w-4 h-4 text-slate-500" />
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Filters</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Date range */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Start Date</label>
          <input
            type="date"
            value={format(dateRange.start, "yyyy-MM-dd")}
            onChange={e => onDateRangeChange({ ...dateRange, start: new Date(e.target.value) })}
            className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md outline-none focus:border-blue-400"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">End Date</label>
          <input
            type="date"
            value={format(dateRange.end, "yyyy-MM-dd")}
            onChange={e => onDateRangeChange({ ...dateRange, end: new Date(e.target.value) })}
            className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md outline-none focus:border-blue-400"
          />
        </div>

        {/* Driver filter */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Driver</label>
          <select
            value={driverId}
            onChange={e => onDriverChange(e.target.value)}
            className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md outline-none focus:border-blue-400 appearance-none cursor-pointer"
          >
            <option value="">All Drivers</option>
            {drivers.map(d => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {/* Customer filter */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Customer</label>
          <select
            value={customerId}
            onChange={e => onCustomerChange(e.target.value)}
            className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md outline-none focus:border-blue-400 appearance-none cursor-pointer"
          >
            <option value="">All Customers</option>
            {customers.map(c => (
              <option key={c.id} value={c.company_name}>
                {c.company_name}
              </option>
            ))}
          </select>
        </div>

        {/* Vehicle filter */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Vehicle</label>
          <select
            value={vehicleId}
            onChange={e => onVehicleChange(e.target.value)}
            className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md outline-none focus:border-blue-400 appearance-none cursor-pointer"
          >
            <option value="">All Vehicles</option>
            {vehicles.map(v => (
              <option key={v.id} value={v.id}>
                {v.truck_id}
              </option>
            ))}
          </select>
        </div>

        {/* Load status filter */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Load Status</label>
          <select
            value={loadStatus}
            onChange={e => onLoadStatusChange(e.target.value)}
            className="w-full h-8 px-2 text-xs border border-slate-200 rounded-md outline-none focus:border-blue-400 appearance-none cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="delivered">Delivered</option>
            <option value="in_transit">In Transit</option>
            <option value="awaiting_docs">Awaiting Docs</option>
            <option value="exception">Exception</option>
          </select>
        </div>
      </div>

      {/* Clear filters button */}
      {hasActiveFilters && (
        <div className="mt-3 flex justify-end">
          <button
            onClick={() => {
              onDriverChange("");
              onCustomerChange("");
              onLoadStatusChange("");
              onVehicleChange("");
            }}
            className="flex items-center gap-1 h-7 px-2 text-xs font-medium text-slate-500 hover:text-red-600 border border-slate-200 hover:border-red-200 rounded-md transition-colors"
          >
            <X className="w-3 h-3" /> Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}