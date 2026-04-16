// src/pages/Drivers.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Phone, Plus, RefreshCw, Search } from "lucide-react";
import { driversRepository } from "@/repositories/fleetops/driversRepository";
import { driverComplianceRepository } from "@/repositories/fleetops/driverComplianceRepository";
import {
  buildDriverComplianceSummary,
  sortDriversByName,
} from "@/utils/complianceEvaluator";
import AddDriverModal from "@/components/drivers/AddDriverModal";
import DriverDrawer from "@/components/drivers/DriverDrawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function StatusBadge({ status }) {
  const value = String(status || "available").toLowerCase();

  const tone =
    value === "inactive"
      ? "bg-slate-100 text-slate-700"
      : value === "off_duty"
        ? "bg-amber-50 text-amber-700"
        : "bg-emerald-50 text-emerald-700";

  const label =
    value === "off_duty"
      ? "Off Duty"
      : value === "inactive"
        ? "Inactive"
        : "Available";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>
      {label}
    </span>
  );
}

function DocStatusBadge({ summary }) {
  const tone =
    summary.overallStatus === "expired"
      ? "bg-red-50 text-red-700"
      : summary.overallStatus === "missing"
        ? "bg-red-50 text-red-700"
        : summary.overallStatus === "expiring_soon"
          ? "bg-amber-50 text-amber-700"
          : summary.overallStatus === "pending_review"
            ? "bg-slate-100 text-slate-700"
            : "bg-emerald-50 text-emerald-700";

  const label =
    summary.overallStatus === "expired"
      ? "Expired"
      : summary.overallStatus === "missing"
        ? "Missing"
        : summary.overallStatus === "expiring_soon"
          ? "Expiring Soon"
          : summary.overallStatus === "pending_review"
            ? "Pending Review"
            : "Complete";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>
      {label}
    </span>
  );
}

function filterDrivers(drivers, query, status) {
  const q = String(query || "").toLowerCase().trim();

  return drivers.filter((driver) => {
    const matchesQuery =
      !q ||
      String(driver.name || "").toLowerCase().includes(q) ||
      String(driver.phone || "").toLowerCase().includes(q) ||
      String(driver.homeBase || "").toLowerCase().includes(q);

    const matchesStatus =
      status === "all" ? true : String(driver.status || "").toLowerCase() === status;

    return matchesQuery && matchesStatus;
  });
}

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [complianceRecords, setComplianceRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [refreshKey, setRefreshKey] = useState(0);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    const unsubDrivers = driversRepository.subscribeDrivers(setDrivers);
    const unsubCompliance = driverComplianceRepository.subscribeCompanyCompliance(
      "dadson-dev",
      setComplianceRecords,
    );

    return () => {
      unsubDrivers?.();
      unsubCompliance?.();
    };
  }, [refreshKey]);

  const complianceMap = useMemo(() => {
    const map = new Map();

    drivers.forEach((driver) => {
      const rows = complianceRecords.filter((record) => record.driverId === driver.id);
      map.set(driver.id, buildDriverComplianceSummary(rows));
    });

    return map;
  }, [drivers, complianceRecords]);

  const filteredDrivers = useMemo(() => {
    return sortDriversByName(filterDrivers(drivers, search, statusFilter));
  }, [drivers, search, statusFilter]);

  function openDriver(driver) {
    setSelectedDriver(driver);
    setIsDrawerOpen(true);
  }

  return (
    <div className="px-4 py-5 md:px-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b px-6 py-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-[34px] leading-none font-semibold tracking-tight text-slate-950">
              Drivers
            </h1>
            <p className="mt-2 text-sm text-slate-500">{drivers.length} total</p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2" onClick={() => setRefreshKey((v) => v + 1)}>
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>

            <Button className="gap-2" onClick={() => setIsAddOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Driver
            </Button>
          </div>
        </div>

        <div className="border-b px-6 py-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Driver, phone, home base..."
                className="pl-9"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 min-w-[160px] rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700"
            >
              <option value="all">All Drivers</option>
              <option value="available">Available</option>
              <option value="off_duty">Off Duty</option>
              <option value="inactive">Inactive</option>
            </select>

            <div className="ml-auto text-sm text-slate-400">
              {filteredDrivers.length} results
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50">
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-medium">Driver</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Current Load / Route</th>
                <th className="px-4 py-3 font-medium">Equipment</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Doc Status</th>
                <th className="px-4 py-3 font-medium">Flags</th>
              </tr>
            </thead>

            <tbody>
              {filteredDrivers.map((driver) => {
                const summary = complianceMap.get(driver.id) || buildDriverComplianceSummary([]);
                const flags = [];

                if (summary.expiredCount > 0) flags.push("Expired");
                if (summary.missingCount > 0) flags.push("Missing");
                if (summary.expiringSoonCount > 0) flags.push("Expiring Soon");

                return (
                  <tr
                    key={driver.id}
                    className="cursor-pointer border-t border-slate-100 text-sm transition hover:bg-slate-50"
                    onClick={() => openDriver(driver)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 font-semibold text-emerald-700">
                          {String(driver.name || "D").slice(0, 1)}
                        </div>
                        <div>
                          <div className="font-medium text-slate-900">{driver.name}</div>
                          <div className="text-xs text-slate-500">
                            {driver.homeBase || "—"}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <StatusBadge status={driver.status} />
                    </td>

                    <td className="px-4 py-3 text-slate-500">
                      {driver.currentLoadNumber ? `Load ${driver.currentLoadNumber}` : "No active load"}
                    </td>

                    <td className="px-4 py-3 text-slate-500">
                      {driver.truckNumber || driver.trailerNumber
                        ? `${driver.truckNumber || "—"} / ${driver.trailerNumber || "—"}`
                        : "—"}
                    </td>

                    <td className="px-4 py-3">
                      {driver.phone ? (
                        <div className="flex items-center gap-2 text-blue-600">
                          <Phone className="h-4 w-4" />
                          {driver.phone}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <DocStatusBadge summary={summary} />
                    </td>

                    <td className="px-4 py-3 text-slate-500">
                      {flags.length > 0 ? flags.join(", ") : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <AddDriverModal open={isAddOpen} onOpenChange={setIsAddOpen} />

      <DriverDrawer
        driver={selectedDriver}
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
      />
    </div>
  );
}