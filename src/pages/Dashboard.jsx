// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { RefreshCw } from "lucide-react";
import KpiRow from "@/components/dashboard/KpiRow";
import TodaysOperations from "@/components/dashboard/TodaysOperations";
import AttentionRequired from "@/components/dashboard/AttentionRequired";
import RecentActivity from "@/components/dashboard/RecentActivity";
import OpenIssues from "@/components/dashboard/OpenIssues";
import QuickActions from "@/components/dashboard/QuickActions";
import FleetSummary from "@/components/dashboard/FleetSummary";
import AlertsPanel from "@/components/dashboard/AlertsPanel";
import DispatchMap from "@/components/dashboard/DispatchMap";
import RouteAlertsSummary from "@/components/dashboard/RouteAlertsSummary";
import { getDashboardViewModel } from "@/repositories/fleetops/dashboardRepository";

export default function Dashboard() {
  const [state, setState] = useState({
    loads: [],
    drivers: [],
    issues: [],
    documents: [],
    settlements: [],
    routeData: [],
  });
  const [loading, setLoading] = useState(true);
  const [dismissedAlerts, setDismissedAlerts] = useState([]);

  async function fetchAll() {
    setLoading(true);
    try {
      const data = await getDashboardViewModel();
      setState(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAll();
  }, []);

  const { loads, drivers, issues, documents, settlements, routeData } = state;

  return (
    <div className="p-5 space-y-5 min-h-full bg-slate-50">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Operations Dashboard</h1>
          <p className="text-xs text-slate-500 mt-0.5">{format(new Date(), "EEEE, MMMM d, yyyy")}</p>
        </div>
        <button
          onClick={fetchAll}
          disabled={loading}
          className="flex items-center gap-2 h-8 px-3 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[0,1,2,3,4,5,6].map((index) => (
            <div key={index} className="h-24 bg-white border border-slate-200 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : (
        <KpiRow loads={loads} drivers={drivers} issues={issues} settlements={settlements} />
      )}

      {!loading ? (
        <>
          <div className="grid lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <AlertsPanel
                loads={loads}
                documents={documents}
                issues={issues}
                dismissed={dismissedAlerts}
                onDismiss={(id) => setDismissedAlerts((prev) => [...prev, id])}
              />
            </div>
            <RouteAlertsSummary routeData={routeData} />
          </div>

          <DispatchMap loads={loads} issues={issues} routeData={routeData} />

          <div className="grid lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 space-y-5">
              <TodaysOperations loads={loads} />
              <RecentActivity loads={loads} documents={documents} />
            </div>
            <div className="space-y-5">
              <AttentionRequired loads={loads} documents={documents} />
              <OpenIssues issues={issues} />
              <FleetSummary drivers={drivers} loads={loads} />
              <QuickActions />
            </div>
          </div>
        </>
      ) : (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="h-56 bg-white border border-slate-200 rounded-lg animate-pulse" />
          <div className="h-56 bg-white border border-slate-200 rounded-lg animate-pulse" />
        </div>
      )}
    </div>
  );
}
