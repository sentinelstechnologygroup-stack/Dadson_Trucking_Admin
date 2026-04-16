// src/components/drivers/DriverDrawer.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Briefcase,
  FileText,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { driversRepository } from "@/repositories/fleetops/driversRepository";
import { driverComplianceRepository } from "@/repositories/fleetops/driverComplianceRepository";
import { loadsRepository } from "@/repositories/fleetops/loadsRepository";
import { issuesRepository } from "@/repositories/fleetops/issuesRepository";
import {
  buildDriverComplianceSummary,
  formatShortDate,
} from "@/utils/complianceEvaluator";
import DriverComplianceTracker from "@/components/drivers/DriverComplianceTracker";
import OnboardingChecklist from "@/components/drivers/OnboardingChecklist";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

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

function ComplianceBadge({ status }) {
  const tone =
    status === "expired"
      ? "bg-red-50 text-red-700"
      : status === "missing"
        ? "bg-red-50 text-red-700"
        : status === "expiring_soon"
          ? "bg-amber-50 text-amber-700"
          : status === "pending_review"
            ? "bg-slate-100 text-slate-700"
            : "bg-emerald-50 text-emerald-700";

  const label =
    status === "expiring_soon"
      ? "Expiring Soon"
      : status === "pending_review"
        ? "Pending Review"
        : status === "expired"
          ? "Expired"
          : status === "missing"
            ? "Missing"
            : "Compliant";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>
      {label}
    </span>
  );
}

function TabButton({ active, children, onClick }) {
  return (
    <button
      type="button"
      className={`border-b-2 px-4 py-3 text-sm font-medium ${
        active
          ? "border-blue-600 text-blue-600"
          : "border-transparent text-slate-600 hover:text-slate-900"
      }`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-slate-900">{value}</div>
    </div>
  );
}

export default function DriverDrawer({
  driver,
  open,
  onOpenChange,
}) {
  const [activeTab, setActiveTab] = useState("overview");
  const [complianceRecords, setComplianceRecords] = useState([]);
  const [driverLoads, setDriverLoads] = useState([]);
  const [driverIssues, setDriverIssues] = useState([]);

  useEffect(() => {
    if (!open || !driver?.id) return;

    driverComplianceRepository.ensureDefaultComplianceRecords(driver);

    const unsubCompliance = driverComplianceRepository.subscribeDriverCompliance(
      driver.id,
      setComplianceRecords,
    );

    const unsubLoads = loadsRepository.subscribeLoads((rows) => {
      setDriverLoads(rows.filter((row) => row.driverId === driver.id));
    });

    const unsubIssues = issuesRepository.subscribeIssues((rows) => {
      setDriverIssues(rows.filter((row) => row.driverId === driver.id));
    });

    return () => {
      unsubCompliance?.();
      unsubLoads?.();
      unsubIssues?.();
    };
  }, [open, driver]);

  const summary = useMemo(
    () => buildDriverComplianceSummary(complianceRecords),
    [complianceRecords],
  );

  const activeLoads = driverLoads.filter((load) =>
    ["assigned", "at_pickup", "in_transit", "at_delivery"].includes(load.status),
  ).length;

  const completedLoads = driverLoads.filter((load) =>
    ["delivered", "pod_complete", "closed"].includes(load.status),
  ).length;

  const openIssues = driverIssues.filter((issue) =>
    ["open", "in_progress"].includes(issue.status),
  ).length;

  if (!driver) return null;

  async function setStatus(status) {
    await driversRepository.updateDriverStatus(driver.id, status);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-[520px]">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-lg font-semibold text-emerald-700">
                {String(driver.name || "D").slice(0, 1)}
              </div>
              <div>
                <div className="text-lg font-semibold text-slate-950">{driver.name}</div>
                <div className="mt-1 flex items-center gap-2">
                  <StatusBadge status={driver.status} />
                  <ComplianceBadge status={summary.overallStatus} />
                </div>
              </div>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className="mt-4 flex overflow-x-auto border-b">
          <TabButton active={activeTab === "overview"} onClick={() => setActiveTab("overview")}>
            Overview
          </TabButton>
          <TabButton active={activeTab === "compliance"} onClick={() => setActiveTab("compliance")}>
            Compliance
          </TabButton>
          <TabButton active={activeTab === "performance"} onClick={() => setActiveTab("performance")}>
            Performance
          </TabButton>
          <TabButton active={activeTab === "loads"} onClick={() => setActiveTab("loads")}>
            Loads
          </TabButton>
          <TabButton active={activeTab === "issues"} onClick={() => setActiveTab("issues")}>
            Issues
          </TabButton>
        </div>

        <div className="space-y-5 py-4">
          {activeTab === "overview" ? (
            <>
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Contact
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Phone className="h-4 w-4 text-slate-400" />
                  {driver.phone || "—"}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  {driver.homeBase || "—"}
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Equipment
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <StatCard label="Truck #" value={driver.truckNumber || "—"} />
                  <StatCard label="Trailer #" value={driver.trailerNumber || "—"} />
                  <StatCard label="License #" value={driver.licenseNumber || "—"} />
                  <StatCard label="License State" value={driver.licenseState || "—"} />
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Performance Snapshot
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <StatCard label="Active Loads" value={activeLoads} />
                  <StatCard label="Completed" value={completedLoads} />
                  <StatCard label="Open Issues" value={openIssues} />
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Set Status
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={driver.status === "available" ? "default" : "outline"}
                    onClick={() => setStatus("available")}
                  >
                    Available
                  </Button>
                  <Button
                    variant={driver.status === "off_duty" ? "default" : "outline"}
                    onClick={() => setStatus("off_duty")}
                  >
                    Off Duty
                  </Button>
                  <Button
                    variant={driver.status === "inactive" ? "default" : "outline"}
                    onClick={() => setStatus("inactive")}
                  >
                    Inactive
                  </Button>
                </div>
              </div>
            </>
          ) : null}

          {activeTab === "compliance" ? (
            <>
              <DriverComplianceTracker
                driver={driver}
                records={complianceRecords}
              />
              <OnboardingChecklist
                driver={driver}
                complianceRecords={complianceRecords}
              />
            </>
          ) : null}

          {activeTab === "performance" ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white">
                <div className="border-b px-4 py-3">
                  <h3 className="text-sm font-semibold text-slate-900">Driver Performance</h3>
                </div>
                <div className="grid gap-3 p-4 md:grid-cols-2">
                  <StatCard label="Loads Completed" value={completedLoads} />
                  <StatCard label="Open Issues" value={openIssues} />
                  <StatCard label="Compliance Alerts" value={summary.expiredCount + summary.missingCount + summary.expiringSoonCount} />
                  <StatCard label="Hire Date" value={formatShortDate(driver.hireDate)} />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b px-4 py-3">
                  <h3 className="text-sm font-semibold text-slate-900">HR Profile</h3>
                  <button type="button" className="text-sm font-medium text-blue-600">
                    Edit
                  </button>
                </div>
                <div className="space-y-4 p-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Briefcase className="mt-0.5 h-4 w-4 text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Employment Status
                      </div>
                      <div className="mt-1 text-slate-900">{driver.employmentStatus || "—"}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Emergency Contact
                      </div>
                      <div className="mt-1 text-slate-900">{driver.emergencyContactName || "—"}</div>
                      <div className="text-slate-500">{driver.emergencyContactPhone || "—"}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Address
                      </div>
                      <div className="mt-1 text-slate-900">{driver.address || "—"}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Truck className="mt-0.5 h-4 w-4 text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Truck Assignment
                      </div>
                      <div className="mt-1 text-slate-900">
                        {driver.truckNumber || driver.trailerNumber
                          ? `${driver.truckNumber || "—"} / ${driver.trailerNumber || "—"}`
                          : "—"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "loads" ? (
            <div className="rounded-xl border border-slate-200 bg-white">
              <div className="border-b px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-900">Driver Loads</h3>
              </div>
              {driverLoads.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-400">
                  No loads assigned to this driver
                </div>
              ) : (
                <div className="divide-y">
                  {driverLoads.map((load) => (
                    <div key={load.id} className="px-4 py-3">
                      <div className="font-medium text-slate-900">#{load.loadNumber}</div>
                      <div className="mt-1 text-sm text-slate-500">
                        {[load.originCity, load.originState].filter(Boolean).join(", ")}
                        {" → "}
                        {[load.destinationCity, load.destinationState].filter(Boolean).join(", ")}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {activeTab === "issues" ? (
            <div className="rounded-xl border border-slate-200 bg-white">
              <div className="border-b px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-900">Driver Issues</h3>
              </div>
              {driverIssues.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-400">
                  No issues linked to this driver
                </div>
              ) : (
                <div className="divide-y">
                  {driverIssues.map((issue) => (
                    <div key={issue.id} className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        <div className="font-medium text-slate-900">{issue.title || issue.category || "Issue"}</div>
                      </div>
                      <div className="mt-1 text-sm text-slate-500">
                        {issue.description || "No description"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="sticky bottom-0 mt-4 flex gap-2 border-t bg-white pt-3">
          <Button className="flex-1 gap-2">
            <ShieldCheck className="h-4 w-4" />
            View All Loads
          </Button>
          <Button variant="outline" className="gap-2">
            <Phone className="h-4 w-4" />
            Call
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}