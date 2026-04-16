import { MapPin, Phone, User, Calendar, Briefcase, AlertCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function DriverHRProfile({ driver, onEdit }) {
  const fields = [
    { key: "hire_date", label: "Hire Date", icon: Calendar, value: driver.hire_date ? new Date(driver.hire_date).toLocaleDateString() : "—" },
    { key: "employment_status", label: "Employment Status", icon: Briefcase, value: driver.employment_status || "active" },
    { key: "emergency_contact_name", label: "Emergency Contact", icon: User, value: driver.emergency_contact_name || "—" },
    { key: "emergency_contact_phone", label: "Emergency Phone", icon: Phone, value: driver.emergency_contact_phone || "—" },
    { key: "address", label: "Address", icon: MapPin, value: driver.address || "—" },
    { key: "truck_assignment", label: "Truck Assignment", icon: Briefcase, value: driver.truck_number || "—" },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <p className="text-sm font-bold text-slate-700">HR Profile</p>
        <button
          onClick={onEdit}
          className="text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
        >
          Edit
        </button>
      </div>

      <div className="p-4 grid grid-cols-1 gap-3">
        {fields.map(f => {
          const Icon = f.icon;
          return (
            <div key={f.key} className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-0 last:pb-0">
              <Icon className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{f.label}</p>
                <p className="text-sm text-slate-800 mt-0.5 truncate">{f.value}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}