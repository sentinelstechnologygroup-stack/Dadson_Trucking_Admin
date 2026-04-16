import { TrendingUp, TrendingDown } from "lucide-react";

export default function AnalyticsKpiCard({ 
  label, 
  value, 
  unit = "", 
  icon: Icon, 
  color = "blue",
  trend = null,
  subtitle = null 
}) {
  const colorClasses = {
    blue:   { bg: "bg-blue-50",   text: "text-blue-600",   border: "border-blue-200" },
    green:  { bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-200" },
    amber:  { bg: "bg-amber-50",   text: "text-amber-600",  border: "border-amber-200" },
    red:    { bg: "bg-red-50",     text: "text-red-600",    border: "border-red-200" },
    violet: { bg: "bg-violet-50",  text: "text-violet-600", border: "border-violet-200" },
  };

  const c = colorClasses[color] || colorClasses.blue;

  return (
    <div className={`${c.bg} border ${c.border} rounded-lg p-4`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{label}</p>
          <div className="flex items-baseline gap-1">
            <p className={`text-2xl font-bold ${c.text}`}>{value}</p>
            {unit && <p className="text-sm text-slate-500">{unit}</p>}
          </div>
          {subtitle && <p className="text-xs text-slate-600 mt-1">{subtitle}</p>}
        </div>
        {Icon && <Icon className={`w-5 h-5 ${c.text} opacity-60 flex-shrink-0`} />}
      </div>
      {trend !== null && (
        <div className={`flex items-center gap-1 text-xs font-medium ${trend >= 0 ? "text-emerald-600" : "text-red-600"}`}>
          {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          <span>{Math.abs(trend)}% {trend >= 0 ? "increase" : "decrease"}</span>
        </div>
      )}
    </div>
  );
}