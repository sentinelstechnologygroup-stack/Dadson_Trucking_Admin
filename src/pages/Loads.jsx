// src/pages/Loads.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  FileWarning,
  Plus,
  RefreshCw,
  Search,
  Truck,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loadsRepository } from "@/repositories/loadsRepository";
import CreateLoadModal from "@/components/loads/CreateLoadModal";
import LoadDetailDrawer from "@/components/loads/LoadDetailDrawer";

const TABS = [
  { key: "all", label: "All Loads" },
  { key: "active", label: "Active" },
  { key: "needs_attention", label: "Needs Action" },
  { key: "missing_docs", label: "Missing Docs" },
  { key: "exceptions", label: "Exceptions" },
  { key: "completed", label: "Completed" },
];

function normalizeText(value) {
  return String(value || "").toLowerCase().trim();
}

function isActiveLoad(status) {
  return ["assigned", "at_pickup", "in_transit", "at_delivery"].includes(status);
}

function isCompletedLoad(status) {
  return ["delivered", "pod_complete", "closed"].includes(status);
}

function loadMatchesTab(load, tab) {
  const status = normalizeText(load.status);

  if (tab === "active") return isActiveLoad(status);
  if (tab === "missing_docs") return !load.hasBol || !load.hasPod;
  if (tab === "exceptions") return Number(load.issueCount || 0) > 0;
  if (tab === "completed") return isCompletedLoad(status);
  if (tab === "needs_attention") {
    return Number(load.issueCount || 0) > 0 || !load.hasBol || !load.hasPod;
  }

  return true;
}

function applyFilters(loads, { query, status, driver, missingDocsOnly, exceptionsOnly, tab }) {
  const q = normalizeText(query);

  return loads.filter((load) => {
    const matchesQuery =
      !q ||
      normalizeText(load.loadNumber).includes(q) ||
      normalizeText(load.driverName).includes(q) ||
      normalizeText(load.customerName).includes(q) ||
      normalizeText(load.originCity).includes(q) ||
      normalizeText(load.destinationCity).includes(q);

    const matchesStatus =
      status === "all" ? true : normalizeText(load.status) === status;

    const matchesDriver =
      driver === "all"
        ? true
        : normalizeText(load.driverId) === driver || normalizeText(load.driverName) === driver;

    const matchesMissingDocs = missingDocsOnly ? !load.hasBol || !load.hasPod : true;
    const matchesExceptions = exceptionsOnly ? Number(load.issueCount || 0) > 0 : true;
    const matchesTab = loadMatchesTab(load, tab);

    return (
      matchesQuery &&
      matchesStatus &&
      matchesDriver &&
      matchesMissingDocs &&
      matchesExceptions &&
      matchesTab
    );
  });
}

function statusTone(status) {
  const value = normalizeText(status);
  if (value === "exception" || value === "cancelled") {
    return "bg-red-50 text-red-700 ring-red-200";
  }
  if (["awaiting_docs", "needs_review"].includes(value)) {
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }
  if (["pod_complete", "closed", "delivered"].includes(value)) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }
  return "bg-blue-50 text-blue-700 ring-blue-200";
}

export default function Loads() {
  const location = useLocation();

  const [loads, setLoads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [driverFilter, setDriverFilter] = useState("all");
  const [missingDocsOnly, setMissingDocsOnly] = useState(false);
  const [exceptionsOnly, setExceptionsOnly] = useState(false);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedLoad, setSelectedLoad] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const prefillCustomerId = location.state?.prefillCustomerId || "";
  const prefillCustomerName = location.state?.prefillCustomerName || "";

  useEffect(() => {
    setLoading(true);
    const unsubscribe = loadsRepository.subscribeLoads((rows) => {
      setLoads(rows || []);
      setLoading(false);
    });

    return () => unsubscribe?.();
  }, [refreshKey]);

  useEffect(() => {
    if (prefillCustomerId || prefillCustomerName) {
      setIsCreateOpen(true);
    }
  }, [prefillCustomerId, prefillCustomerName]);

  const driverOptions = useMemo(() => {
    const map = new Map();

    loads.forEach((load) => {
      const key = load.driverId || load.driverName;
      if (!key) return;
      map.set(key, {
        value: normalizeText(key),
        label: load.driverName || load.driverId,
      });
    });

    return Array.from(map.values());
  }, [loads]);

  const filteredLoads = useMemo(() => {
    return applyFilters(loads, {
      query: search,
      status: statusFilter,
      driver: driverFilter,
      missingDocsOnly,
      exceptionsOnly,
      tab: activeTab,
    });
  }, [loads, search, statusFilter, driverFilter, missingDocsOnly, exceptionsOnly, activeTab]);

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setDriverFilter("all");
    setMissingDocsOnly(false);
    setExceptionsOnly(false);
    setActiveTab("all");
  }

  function openLoad(load) {
    setSelectedLoad(load);
    setIsDetailOpen(true);
  }

  function handleRowAction(action, load, event) {
    event?.stopPropagation?.();

    if (action === "open" || action === "edit" || action === "docs" || action === "issues") {
      openLoad(load);
      return;
    }

    if (action === "review") {
      setSelectedLoad(load);
      setIsDetailOpen(true);
      return;
    }

    if (action === "close") {
      setSelectedLoad(load);
      setIsDetailOpen(true);
    }
  }

  return (
    <div className="px-4 py-5 md:px-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b px-6 py-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-[34px] leading-none font-semibold tracking-tight text-slate-950">
              Loads
            </h1>
            <p className="mt-2 text-sm text-slate-500">{loads.length} total</p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2" onClick={() => setRefreshKey((v) => v + 1)}>
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>

            <Button className="gap-2" onClick={() => setIsCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Create Load
            </Button>
          </div>
        </div>

        <div className="border-b px-6 pt-4">
          <div className="flex flex-wrap gap-6">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`border-b-2 pb-3 text-sm font-medium transition ${
                  activeTab === tab.key
                    ? "border-[#3155e7] text-[#3155e7]"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="border-b px-6 py-3">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Load #, driver, customer, city..."
                className="pl-9"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 min-w-[140px] rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700"
            >
              <option value="all">Status</option>
              <option value="assigned">Assigned</option>
              <option value="at_pickup">At Pickup</option>
              <option value="in_transit">In Transit</option>
              <option value="at_delivery">At Delivery</option>
              <option value="delivered">Delivered</option>
              <option value="pod_complete">POD Complete</option>
              <option value="closed">Closed</option>
              <option value="awaiting_docs">Awaiting Docs</option>
              <option value="exception">Exception</option>
            </select>

            <select
              value={driverFilter}
              onChange={(e) => setDriverFilter(e.target.value)}
              className="h-10 min-w-[140px] rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700"
            >
              <option value="all">Any Driver</option>
              {driverOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <Button
              type="button"
              variant={missingDocsOnly ? "default" : "outline"}
              onClick={() => setMissingDocsOnly((v) => !v)}
              className="gap-2"
            >
              <FileWarning className="h-4 w-4" />
              Missing Docs
            </Button>

            <Button
              type="button"
              variant={exceptionsOnly ? "default" : "outline"}
              onClick={() => setExceptionsOnly((v) => !v)}
              className="gap-2"
            >
              <AlertTriangle className="h-4 w-4" />
              Exceptions Only
            </Button>

            <div className="ml-auto text-sm text-slate-400">
              {filteredLoads.length} results
            </div>
          </div>
        </div>

        <div className="min-h-[420px] px-6 py-6">
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
              Loading loads...
            </div>
          ) : filteredLoads.length === 0 ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
              <div className="rounded-full bg-slate-100 p-4">
                <Truck className="h-8 w-8 text-slate-300" />
              </div>
              <h2 className="mt-5 text-2xl font-medium text-slate-800">
                No loads match your filters
              </h2>
              <p className="mt-2 text-sm text-slate-400">Try adjusting your search or filters</p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 text-sm font-medium text-[#3155e7]"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-slate-50">
                    <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                      <th className="px-4 py-3 font-medium">Load #</th>
                      <th className="px-4 py-3 font-medium">Customer</th>
                      <th className="px-4 py-3 font-medium">Driver</th>
                      <th className="px-4 py-3 font-medium">Route</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Docs</th>
                      <th className="px-4 py-3 font-medium">Issues</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLoads.map((load) => {
                      const routeText = [
                        [load.originCity, load.originState].filter(Boolean).join(", "),
                        [load.destinationCity, load.destinationState].filter(Boolean).join(", "),
                      ]
                        .filter(Boolean)
                        .join(" → ");

                      return (
                        <tr
                          key={load.id}
                          onClick={() => openLoad(load)}
                          className="cursor-pointer border-t border-slate-100 text-sm transition hover:bg-slate-50"
                        >
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {load.loadNumber || "—"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {load.customerName || "—"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {load.driverName || "Unassigned"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {routeText || "—"}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${statusTone(
                                load.status,
                              )}`}
                            >
                              {load.status || "—"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {load.hasBol && load.hasPod ? "Complete" : "Missing"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {load.issueCount || 0}
                          </td>
                          <td
                            className="px-4 py-3 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={(e) => handleRowAction("open", load, e)}
                                className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                              >
                                Open
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleRowAction("edit", load, e)}
                                className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                              >
                                Edit
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <CreateLoadModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        prefillCustomerId={prefillCustomerId}
        prefillCustomerName={prefillCustomerName}
      />

      <LoadDetailDrawer
        load={selectedLoad}
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        onSaved={() => setRefreshKey((v) => v + 1)}
      />
    </div>
  );
}