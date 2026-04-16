import { useMemo } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import AnalyticsKpiCard from "./AnalyticsKpiCard";
import { Users, TrendingUp, CheckCircle2 } from "lucide-react";

export default function DriverAnalyticsPanel({ drivers = [], loads = [], documents = [], events = [] }) {
  const analytics = useMemo(() => {
    // Driver performance data
    const driverPerformance = drivers.map(driver => {
      const driverLoads = loads.filter(l => l.driver_id === driver.id);
      const completedLoads = driverLoads.filter(l => ["delivered", "pod_complete", "closed"].includes(l.status));
      
      // On-time delivery: loads delivered on or before delivery_date
      const onTimeLoads = completedLoads.filter(l => {
        if (!l.delivery_date) return false;
        const deliveredDate = new Date(l.updated_date);
        const expectedDate = new Date(l.delivery_date);
        return deliveredDate <= expectedDate;
      }).length;

      const onTimeRate = completedLoads.length > 0 ? Math.round((onTimeLoads / completedLoads.length) * 100) : 0;

      // Document compliance: loads with all required docs
      const docsCompliant = driverLoads.filter(l => l.has_bol && l.has_pod && l.has_driver_signature).length;
      const docComplianceRate = driverLoads.length > 0 ? Math.round((docsCompliant / driverLoads.length) * 100) : 0;

      return {
        name: driver.name,
        loadCount: driverLoads.length,
        completedCount: completedLoads.length,
        onTimeRate,
        docComplianceRate,
        status: driver.status,
      };
    });

    // Sort by load count
    const topPerformers = driverPerformance
      .filter(d => d.loadCount > 0)
      .sort((a, b) => b.loadCount - a.loadCount)
      .slice(0, 5);

    // Average metrics
    const avgOnTime = topPerformers.length > 0 
      ? Math.round(topPerformers.reduce((sum, d) => sum + d.onTimeRate, 0) / topPerformers.length)
      : 0;

    const avgDocCompliance = topPerformers.length > 0
      ? Math.round(topPerformers.reduce((sum, d) => sum + d.docComplianceRate, 0) / topPerformers.length)
      : 0;

    // Active drivers count
    const activeDrivers = drivers.filter(d => ["available", "on_load", "off_duty"].includes(d.status)).length;

    // On-load drivers
    const onLoadDrivers = drivers.filter(d => d.status === "on_load").length;

    return {
      totalDrivers: drivers.length,
      activeDrivers,
      onLoadDrivers,
      avgOnTime,
      avgDocCompliance,
      topPerformers,
    };
  }, [drivers, loads, documents, events]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <AnalyticsKpiCard
          label="Active Drivers"
          value={analytics.activeDrivers}
          subtitle={`of ${analytics.totalDrivers}`}
          icon={Users}
          color="blue"
        />
        <AnalyticsKpiCard
          label="On-Load Drivers"
          value={analytics.onLoadDrivers}
          icon={TrendingUp}
          color="emerald"
        />
        <AnalyticsKpiCard
          label="Avg. On-Time Rate"
          value={analytics.avgOnTime}
          unit="%"
          icon={CheckCircle2}
          color="violet"
        />
        <AnalyticsKpiCard
          label="Avg. Doc Compliance"
          value={analytics.avgDocCompliance}
          unit="%"
          icon={CheckCircle2}
          color="amber"
        />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* On-Time Performance */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h3 className="text-sm font-bold text-slate-900 mb-4">On-Time Delivery Rate by Driver</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.topPerformers}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" fontSize={12} angle={-45} textAnchor="end" height={80} />
              <YAxis fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0" }} />
              <Bar dataKey="onTimeRate" fill="#10b981" name="On-Time %" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Load Volume vs Compliance */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Load Volume & Document Compliance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.topPerformers}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" fontSize={12} angle={-45} textAnchor="end" height={80} />
              <YAxis fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0" }} />
              <Legend />
              <Bar dataKey="loadCount" fill="#3b82f6" name="Loads" />
              <Bar dataKey="docComplianceRate" fill="#8b5cf6" name="Doc Compliance %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}