// src/pages/Issues.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, ChevronDown, Plus, RefreshCw, Search, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import IssueKpiRow from "@/components/issues/IssueKpiRow";
import IssueQueue from "@/components/issues/IssueQueue";
import IssueDetailPanel from "@/components/issues/IssueDetailPanel";
import CreateIssueModal from "@/components/issues/CreateIssueModal";
import { getIssuesViewModel, updateIssue } from "@/repositories/fleetops/issuesRepository";

const VIEW_TABS = [
  { id: "open", label: "Open" },
  { id: "in_progress", label: "In Progress" },
  { id: "all", label: "All Issues" },
  { id: "resolved", label: "Resolved" },
];

const PRIORITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

export default function Issues() {
  const [issues, setIssues] = useState([]);
  const [loads, setLoads] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeView, setActiveView] = useState("open");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [driverFilter, setDriverFilter] = useState("");
  const [search, setSearch] = useState("");
  const [ageFilter, setAgeFilter] = useState("");

  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showCreate, setShowCreate] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getIssuesViewModel();
      setIssues(data.issues);
      setLoads(data.loads);
      setDrivers(data.drivers);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const loadMap = useMemo(() => {
    const map = {};
    loads.forEach((load) => {
      map[load.id] = load;
      if (load.loadNumber) map[`num_${load.loadNumber}`] = load;
    });
    return map;
  }, [loads]);

  const enrichedIssues = useMemo(() => issues.map((issue) => {
    const created = new Date(issue.createdAt || 0);
    const ageHours = (Date.now() - created.getTime()) / (1000 * 60 * 60);
    const load = loadMap[issue.loadId] || loadMap[`num_${issue.loadNumber}`];
    return {
      ...issue,
      created_date: issue.createdAt,
      load_id: issue.loadId,
      load_number: issue.loadNumber,
      driver_id: issue.driverId,
      driver_name: issue.driverName,
      issue_number: issue.issueNumber,
      resolution_notes: issue.resolutionNotes,
      _ageHours: ageHours,
      _load: load,
    };
  }), [issues, loadMap]);

  const filtered = useMemo(() => {
    let result = enrichedIssues;

    if (activeView === "open") result = result.filter((item) => item.status === "open");
    else if (activeView === "in_progress") result = result.filter((item) => item.status === "in_progress");
    else if (activeView === "resolved") result = result.filter((item) => ["resolved", "closed"].includes(item.status));

    if (categoryFilter) result = result.filter((item) => item.category === categoryFilter);
    if (priorityFilter) result = result.filter((item) => item.priority === priorityFilter);
    if (driverFilter) result = result.filter((item) => item.driverId === driverFilter || item.driverName === driverFilter);

    if (ageFilter === "24h") result = result.filter((item) => item._ageHours <= 24);
    else if (ageFilter === "48h") result = result.filter((item) => item._ageHours > 24 && item._ageHours <= 48);
    else if (ageFilter === "7d") result = result.filter((item) => item._ageHours > 48 && item._ageHours <= 168);
    else if (ageFilter === "old") result = result.filter((item) => item._ageHours > 168);

    if (search) {
      const q = search.toLowerCase();
      result = result.filter((item) =>
        item.loadNumber?.toLowerCase().includes(q)
        || item.driverName?.toLowerCase().includes(q)
        || item.description?.toLowerCase().includes(q)
        || item.issueNumber?.toLowerCase().includes(q)
      );
    }

    return [...result].sort((a, b) => {
      const pa = PRIORITY_ORDER[a.priority] ?? 99;
      const pb = PRIORITY_ORDER[b.priority] ?? 99;
      if (pa !== pb) return pa - pb;
      return b._ageHours - a._ageHours;
    });
  }, [enrichedIssues, activeView, categoryFilter, priorityFilter, driverFilter, ageFilter, search]);

  async function handleAction(action, issue, payload = {}) {
    if (action === "resolve") {
      await updateIssue(issue.id, { status: "resolved", resolutionNotes: payload?.notes || issue.resolutionNotes });
    } else if (action === "progress") {
      await updateIssue(issue.id, { status: "in_progress" });
    } else if (action === "critical") {
      await updateIssue(issue.id, { priority: "critical" });
    } else if (action === "close") {
      await updateIssue(issue.id, { status: "closed" });
    } else if (action === "notes") {
      await updateIssue(issue.id, { resolutionNotes: payload?.notes || "" });
    }
    await fetchAll();
  }

  const categoryOptions = [...new Set(issues.map((item) => item.category).filter(Boolean))];

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4">
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-900">Issues & Exceptions</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {issues.filter((item) => ["open", "in_progress"].includes(item.status)).length} active issues
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 h-8 px-3 bg-red-600 text-white rounded-md text-xs font-medium hover:bg-red-700 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          New Issue
        </button>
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
          <IssueKpiRow issues={enrichedIssues} onFilter={setActiveView} />
        </div>
      ) : null}

      <div className="bg-white border-b border-slate-200 mt-4">
        <div className="px-6 flex items-center border-b border-slate-100 overflow-x-auto">
          {VIEW_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id)}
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
          <div className="relative min-w-[220px] max-w-xs flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Load #, driver, issue number…"
              className="w-full h-8 pl-9 pr-8 bg-slate-50 border border-slate-200 rounded-md text-sm placeholder:text-slate-400 outline-none focus:border-blue-400"
            />
            {search ? (
              <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2">
                <X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600" />
              </button>
            ) : null}
          </div>

          <SelectFilter value={categoryFilter} onChange={setCategoryFilter} label="Category">
            <option value="">All Categories</option>
            {categoryOptions.map((category) => <option key={category} value={category}>{category}</option>)}
          </SelectFilter>

          <SelectFilter value={priorityFilter} onChange={setPriorityFilter} label="Priority">
            <option value="">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </SelectFilter>

          <SelectFilter value={driverFilter} onChange={setDriverFilter} label="Driver">
            <option value="">Any Driver</option>
            {drivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.name}</option>)}
          </SelectFilter>

          <SelectFilter value={ageFilter} onChange={setAgeFilter} label="Age">
            <option value="">Any Age</option>
            <option value="24h">0–24h</option>
            <option value="48h">24–48h</option>
            <option value="7d">2–7d</option>
            <option value="old">7d+</option>
          </SelectFilter>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        <div className={`flex-1 overflow-auto transition-all ${selectedIssue ? "hidden lg:block lg:flex-1" : ""}`}>
          {loading ? (
            <div className="p-4 space-y-2">
              {[...Array(8)].map((_, index) => (
                <div key={index} className="h-12 bg-white border border-slate-100 rounded animate-pulse" />
              ))}
            </div>
          ) : filtered.length ? (
            <IssueQueue
              issues={filtered}
              selectedIssueId={selectedIssue?.id}
              onSelect={setSelectedIssue}
              onAction={handleAction}
            />
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400">
              <div className="text-center">
                <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-medium">No issues match this view.</p>
              </div>
            </div>
          )}
        </div>

        {selectedIssue ? (
          <div className="w-full lg:w-[420px] xl:w-[460px] flex-shrink-0 border-l border-slate-200 bg-white overflow-hidden flex flex-col">
            <IssueDetailPanel
              issue={selectedIssue}
              load={selectedIssue._load}
              onClose={() => setSelectedIssue(null)}
              onAction={handleAction}
            />
          </div>
        ) : null}
      </div>

      {showCreate ? (
        <CreateIssueModal
          loads={loads}
          drivers={drivers}
          onClose={() => setShowCreate(false)}
          onSaved={() => {
            setShowCreate(false);
            fetchAll();
          }}
        />
      ) : null}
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
