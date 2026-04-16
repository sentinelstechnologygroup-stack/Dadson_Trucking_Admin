// src/pages/Settlements.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, RefreshCw, Search, X } from "lucide-react";
import SettlementKpiRow from "@/components/settlements/SettlementKpiRow";
import SettlementTable from "@/components/settlements/SettlementTable";
import SettlementDetailPanel from "@/components/settlements/SettlementDetailPanel";
import SettlementReporting from "@/components/settlements/SettlementReporting";
import {
  createIssueFromSettlement,
  getSettlementsViewModel,
  settlementsRepository,
} from "@/repositories/fleetops/settlementsRepository";

const VIEW_TABS = [
  { id: "readiness", label: "Readiness Queue" },
  { id: "settlements", label: "Settlement Records" },
  { id: "reports", label: "Reporting" },
];

const READINESS_FILTERS = [
  { id: "all", label: "All" },
  { id: "ready", label: "Ready" },
  { id: "blocked", label: "Blocked" },
  { id: "review", label: "Needs Review" },
];

export default function Settlements() {
  const [loads, setLoads] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [issues, setIssues] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeView, setActiveView] = useState("readiness");
  const [readinessFilter, setReadinessFilter] = useState("all");
  const [settlementStatus, setSettlementStatus] = useState("");
  const [search, setSearch] = useState("");
  const [driverFilter, setDriverFilter] = useState("");
  const [selectedLoad, setSelectedLoad] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getSettlementsViewModel();
      setLoads(data.loads);
      setSettlements(data.settlements);
      setIssues(data.issues);
      setDrivers(data.drivers);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const enrichedLoads = useMemo(() => loads.map((load) => ({
    ...load,
    load_number: load.loadNumber,
    driver_name: load.driverName,
    customer_name: load.customerName,
    origin_city: load.originCity,
    origin_state: load.originState,
    destination_city: load.destinationCity,
    destination_state: load.destinationState,
    pickup_date: load.pickupDate,
    delivery_date: load.deliveryDate,
    has_bol: load.hasBol,
    has_pod: load.hasPod,
    has_driver_signature: load.hasDriverSignature,
    has_receiver_signature: load.hasReceiverSignature,
  })), [loads]);

  const filteredLoads = useMemo(() => {
    let result = enrichedLoads;
    if (readinessFilter === "ready") result = result.filter((load) => load._ready);
    else if (readinessFilter === "blocked") result = result.filter((load) => !load._ready && load._blockReasons.length > 0);
    else if (readinessFilter === "review") result = result.filter((load) => ["needs_review", "exception"].includes(load.status));

    if (search) {
      const q = search.toLowerCase();
      result = result.filter((load) =>
        load.loadNumber?.toLowerCase().includes(q)
        || load.driverName?.toLowerCase().includes(q)
        || load.customerName?.toLowerCase().includes(q)
      );
    }
    if (driverFilter) result = result.filter((load) => load.driverId === driverFilter);
    return result;
  }, [enrichedLoads, readinessFilter, search, driverFilter]);

  const filteredSettlements = useMemo(() => {
    let result = settlements.map((settlement) => ({
      ...settlement,
      driver_name: settlement.driverName,
      load_number: settlement.loadNumber,
    }));
    if (settlementStatus) result = result.filter((item) => item.status === settlementStatus);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((item) => item.driverName?.toLowerCase().includes(q));
    }
    if (driverFilter) result = result.filter((item) => item.driverId === driverFilter);
    return result;
  }, [settlements, settlementStatus, search, driverFilter]);

  async function handleLoadAction(action, load) {
    if (action === "approve") {
      await updateLoad(load.id, { status: "pod_complete" });
      if (!load._settlement) {
        await createSettlement({
          loadId: load.id,
          loadNumber: load.loadNumber,
          driverId: load.driverId,
          driverName: load.driverName,
          status: "pending",
          grossAmount: load.rate || 0,
          deductions: 0,
          netAmount: load.rate || 0,
        });
      }
    } else if (action === "review") {
      await updateLoad(load.id, { status: "needs_review" });
    } else if (action === "flag") {
      await createIssueFromSettlement({
        loadId: load.id,
        loadNumber: load.loadNumber,
        driverId: load.driverId,
        driverName: load.driverName,
        category: "other",
        priority: "high",
        status: "open",
        description: "Flagged for manual settlement review",
      });
    }
    await fetchAll();
  }

  const readyCount = enrichedLoads.filter((load) => load._ready).length;
  const blockedCount = enrichedLoads.filter((load) => !load._ready && load._blockReasons.length > 0).length;
  const reviewCount = enrichedLoads.filter((load) => ["needs_review", "exception"].includes(load.status)).length;
  const pendingCount = settlements.filter((settlement) => settlement.status === "pending").length;
  const approvedCount = settlements.filter((settlement) => settlement.status === "approved").length;
  const paidCount = settlements.filter((settlement) => settlement.status === "paid").length;

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4">
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-900">Settlements</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {readyCount} loads ready · {blockedCount} blocked · {pendingCount} settlements pending
          </p>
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

      {!loading ? (
        <div className="px-6 pt-4">
          <SettlementKpiRow
            readyCount={readyCount}
            blockedCount={blockedCount}
            reviewCount={reviewCount}
            pendingCount={pendingCount}
            approvedCount={approvedCount}
            paidCount={paidCount}
            onFilter={(value) => { setReadinessFilter(value); setActiveView("readiness"); }}
          />
        </div>
      ) : null}

      <div className="bg-white border-b border-slate-200 mt-4">
        <div className="px-6 flex items-center border-b border-slate-100 overflow-x-auto">
          {VIEW_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveView(tab.id); setSearch(""); }}
              className={`flex-shrink-0 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeView === tab.id
                  ? "border-blue-600 text-blue-700"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="px-6 py-2.5 flex items-center gap-3 flex-wrap">
          <div className="relative min-w-[200px] max-w-xs flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={activeView === "readiness" ? "Load #, driver, customer…" : "Driver name…"}
              className="w-full h-8 pl-9 pr-8 bg-slate-50 border border-slate-200 rounded-md text-sm placeholder:text-slate-400 outline-none focus:border-blue-400"
            />
            {search ? (
              <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2">
                <X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600" />
              </button>
            ) : null}
          </div>

          {activeView === "readiness" ? (
            <div className="flex gap-1.5">
              {READINESS_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setReadinessFilter(filter.id)}
                  className={`h-7 px-3 rounded-full text-xs font-medium transition-colors ${
                    readinessFilter === filter.id
                      ? "bg-blue-50 text-blue-700 border border-blue-200"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          ) : (
            <SelectFilter value={settlementStatus} onChange={setSettlementStatus}>
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="paid">Paid</option>
            </SelectFilter>
          )}

          <SelectFilter value={driverFilter} onChange={setDriverFilter}>
            <option value="">Any Driver</option>
            {drivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.name}</option>)}
          </SelectFilter>

          {(search || driverFilter) ? (
            <button
              onClick={() => { setSearch(""); setDriverFilter(""); }}
              className="flex items-center gap-1 h-8 px-3 text-xs font-medium text-slate-500 hover:text-red-600 border border-slate-200 hover:border-red-200 rounded-md transition-colors"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        {loading ? (
          <div className="flex-1 p-4 space-y-1.5">
            {[...Array(8)].map((_, index) => (
              <div key={index} className="h-12 bg-white border border-slate-100 rounded animate-pulse" />
            ))}
          </div>
        ) : activeView === "reports" ? (
          <div className="flex-1 overflow-auto p-5">
            <SettlementReporting
              loads={loads.map((load) => ({
                ...load,
                status: load.status,
                load_number: load.loadNumber,
                driver_name: load.driverName,
                customer_name: load.customerName,
                delivery_date: load.deliveryDate,
              }))}
              drivers={drivers}
              settlements={settlements.map((settlement) => ({
                ...settlement,
                load_id: settlement.loadId,
                driver_id: settlement.driverId,
                driver_name: settlement.driverName,
                gross_amount: settlement.grossAmount,
                deductions: settlement.deductions,
                net_amount: settlement.netAmount,
                created_date: settlement.createdAt,
              }))}
            />
          </div>
        ) : (
          <div className="flex-1 overflow-hidden flex">
            <div className={`flex-1 overflow-auto transition-all ${selectedLoad ? "hidden lg:block lg:flex-1" : ""}`}>
              <SettlementTable
                loads={activeView === "readiness" ? filteredLoads : null}
                settlements={activeView === "settlements" ? filteredSettlements : null}
                mode={activeView}
                selectedLoadId={selectedLoad?.id}
                onSelectLoad={setSelectedLoad}
                onAction={handleLoadAction}
              />
            </div>

            {selectedLoad ? (
              <div className="w-full lg:w-[420px] xl:w-[460px] flex-shrink-0 border-l border-slate-200 bg-white overflow-hidden flex flex-col">
                <SettlementDetailPanel
                  load={selectedLoad}
                  issues={issues.filter((issue) => issue.loadId === selectedLoad.id)}
                  settlement={selectedLoad._settlement}
                  onClose={() => setSelectedLoad(null)}
                  onAction={handleLoadAction}
                />
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

function SelectFilter({ value, onChange, children }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 pl-3 pr-7 bg-white border border-slate-200 rounded-md text-sm text-slate-700 outline-none focus:border-blue-400 appearance-none cursor-pointer"
      >
        {children}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
    </div>
  );
}
