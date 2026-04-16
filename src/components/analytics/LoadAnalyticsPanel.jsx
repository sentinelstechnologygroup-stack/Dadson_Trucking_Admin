import { useMemo } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import AnalyticsKpiCard from "./AnalyticsKpiCard";
import { Package, Clock, Zap, TrendingUp } from "lucide-react";
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, differenceInDays } from "date-fns";

export default function LoadAnalyticsPanel({ loads = [], events = [] }) {
  const now = new Date();
  const thisWeekStart = startOfWeek(now);
  const thisWeekEnd = endOfWeek(now);
  const thisMonthStart = startOfMonth(now);
  const thisMonthEnd = endOfMonth(now);

  const analytics = useMemo(() => {
    // Week metrics
    const loadsThisWeek = loads.filter(l => {
      const created = new Date(l.created_date);
      return created >= thisWeekStart && created <= thisWeekEnd;
    });

    // Month metrics
    const loadsThisMonth = loads.filter(l => {
      const created = new Date(l.created_date);
      return created >= thisMonthStart && created <= thisMonthEnd;
    });

    // Completion metrics
    const completedLoads = loads.filter(l => ["delivered", "pod_complete", "closed"].includes(l.status));

    // Calculate average delivery time
    const deliveryEvents = events.filter(e => e.event_type === "delivery_completed");
    const pickupEvents = events.filter(e => e.event_type === "pickup_completed");
    
    let totalDeliveryHours = 0;
    let completedCount = 0;

    completedLoads.forEach(load => {
      const pickup = pickupEvents.find(e => e.load_id === load.id);
      const delivery = deliveryEvents.find(e => e.load_id === load.id);
      
      if (pickup && delivery) {
        const diffHours = (new Date(delivery.timestamp) - new Date(pickup.timestamp)) / (1000 * 60 * 60);
        if (diffHours > 0) {
          totalDeliveryHours += diffHours;
          completedCount++;
        }
      }
    });

    const avgDeliveryHours = completedCount > 0 ? Math.round(totalDeliveryHours / completedCount) : 0;

    // Loads per driver
    const loadsPerDriver = {};
    loads.forEach(l => {
      if (l.driver_name) {
        loadsPerDriver[l.driver_name] = (loadsPerDriver[l.driver_name] || 0) + 1;
      }
    });

    const topDrivers = Object.entries(loadsPerDriver)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ driver: name, loads: count }));

    // Completion trend (last 7 days)
    const completionTrend = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      const dayCrated = loads.filter(l => {
        const created = new Date(l.created_date);
        return created >= dayStart && created <= dayEnd;
      }).length;

      const dayCompleted = completedLoads.filter(l => {
        const updated = new Date(l.updated_date);
        return updated >= dayStart && updated <= dayEnd;
      }).length;

      completionTrend.push({
        date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        created: dayCrated,
        completed: dayCompleted,
      });
    }

    return {
      loadsThisWeek: loadsThisWeek.length,
      loadsThisMonth: loadsThisMonth.length,
      avgDeliveryHours,
      completedLoads: completedLoads.length,
      topDrivers,
      completionTrend,
    };
  }, [loads, events, thisWeekStart, thisWeekEnd, thisMonthStart, thisMonthEnd]);

  const completionRate = loads.length > 0 ? Math.round((analytics.completedLoads / loads.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <AnalyticsKpiCard
          label="Loads This Week"
          value={analytics.loadsThisWeek}
          icon={Package}
          color="blue"
        />
        <AnalyticsKpiCard
          label="Loads This Month"
          value={analytics.loadsThisMonth}
          icon={TrendingUp}
          color="emerald"
        />
        <AnalyticsKpiCard
          label="Avg. Delivery Time"
          value={analytics.avgDeliveryHours}
          unit="hours"
          icon={Clock}
          color="amber"
        />
        <AnalyticsKpiCard
          label="Completion Rate"
          value={completionRate}
          unit="%"
          icon={Zap}
          color="violet"
        />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Completion Trend */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Load Completion Trend (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={analytics.completionTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0" }} />
              <Legend />
              <Line type="monotone" dataKey="created" stroke="#3b82f6" name="Created" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="completed" stroke="#10b981" name="Completed" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Drivers */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Top Drivers by Load Volume</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={analytics.topDrivers}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="driver" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0" }} />
              <Bar dataKey="loads" fill="#8b5cf6" name="Loads" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}