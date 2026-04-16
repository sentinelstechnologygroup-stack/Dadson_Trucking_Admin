import { Plus, UserCheck, FileSearch, DollarSign, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ACTIONS = [
  { label: "Create New Load",    icon: Plus,        accent: "bg-blue-600 hover:bg-blue-700",     path: "/Loads" },
  { label: "Assign Driver",      icon: UserCheck,   accent: "bg-violet-600 hover:bg-violet-700", path: "/Drivers" },
  { label: "Review Documents",   icon: FileSearch,  accent: "bg-orange-500 hover:bg-orange-600", path: "/Documents" },
  { label: "Open Settlements",   icon: DollarSign,  accent: "bg-emerald-600 hover:bg-emerald-700", path: "/Settlements" },
  { label: "Manage Drivers",     icon: Users,       accent: "bg-slate-600 hover:bg-slate-700",   path: "/Drivers" },
];

export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="px-5 py-3.5 border-b border-slate-100">
        <h2 className="text-sm font-semibold text-slate-900">Quick Actions</h2>
      </div>
      <div className="p-4 grid grid-cols-1 gap-2">
        {ACTIONS.map(({ label, icon: Icon, accent, path }) => (
          <button
            key={label}
            onClick={() => navigate(path)}
            className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition-colors duration-150 cursor-pointer ${accent}`}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}