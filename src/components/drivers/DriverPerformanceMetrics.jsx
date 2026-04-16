// src/components/drivers/DriverPerformanceMetrics.jsx
import { TrendingUp, Zap, CheckCircle2, AlertTriangle, Clock } from "lucide-react";

function average(numbers) {
  if (!numbers.length) return 0;
  return numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
}

export default function DriverPerformanceMetrics({
  driver,
  loads,
  issues,
  complianceDocs = [],
}) {
  const completedLoads = loads.filter(
    (load) => load.driverId === driver.id && ["delivered", "pod_complete", "closed"].includes(load.status),
  );

  const openIssues = issues.filter(
    (issue) => issue.driverId === driver.id && ["open", "in_progress"].includes(issue.status),
  );

  const onTimeDeliveries = completedLoads.filter((load) => {
    if (!load.deliveryDate || !load.updatedAt) return false;
    return new Date(load.updatedAt) <= new Date(load.deliveryDate);
  });

  const validDocs = complianceDocs.filter((doc) => doc.status === "valid").length;
  const complianceRate = complianceDocs.length
    ? Math.round((validDocs / complianceDocs.length) * 100)
    : 0;

  const deliveryDurations = completedLoads
    .filter((load) => load.pickupDate && load.updatedAt)
    .map((load) => {
      const start = new Date(load.pickupDate).getTime();
      const end = new Date(load.updatedAt).getTime();
      return (end - start) / (1000 * 60 * 60 * 24);
    })
    .filter((days) => Number.isFinite(days) && days >= 0);

  const avgDeliveryTime = average(deliveryDurations).toFixed(1);
  const onTimeRate = completedLoads.length
    ? Math.round((onTimeDeliveries.length / completedLoads.length) * 100)
    : 0;

  const metrics = [
    {
      label: "On-Time Delivery",
      value: `${onTimeRate}%`,
      icon: TrendingUp,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Document Compliance",
      value: `${complianceRate}%`,
      icon: CheckCircle2,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Loads Completed",
      value: completedLoads.length,
      icon: Zap,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Issues Reported",
      value: openIssues.length,
      icon: AlertTriangle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "Avg Delivery Time",
      value: `${avgDeliveryTime}d`,
      icon: Clock,
      color: "text-slate-600",
      bg: "bg-slate-50",
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
        <p className="text-sm font-bold text-slate-700">Driver Performance</p>
      </div>
      <div className="p-4 grid grid-cols-2 gap-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className={`rounded-lg p-3 ${metric.bg}`}>
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs font-semibold text-slate-600">{metric.label}</p>
                <Icon className={`w-3.5 h-3.5 ${metric.color}`} />
              </div>
              <p className={`text-lg font-bold ${metric.color}`}>{metric.value}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
