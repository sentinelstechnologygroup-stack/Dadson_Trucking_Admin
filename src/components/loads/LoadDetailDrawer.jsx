// src/components/loads/LoadDetailDrawer.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  FileCheck,
  Loader2,
  MapPin,
  Pencil,
  Save,
  Truck,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { loadsRepository } from "@/repositories/loadsRepository";

const STATUSES = [
  { value: "assigned", label: "Assigned" },
  { value: "at_pickup", label: "At Pickup" },
  { value: "in_transit", label: "In Transit" },
  { value: "at_delivery", label: "At Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "awaiting_docs", label: "Awaiting Docs" },
  { value: "pod_complete", label: "POD Complete" },
  { value: "closed", label: "Closed" },
  { value: "exception", label: "Exception" },
  { value: "cancelled", label: "Cancelled" },
];

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString();
}

function buildForm(load) {
  return {
    loadNumber: load?.loadNumber || "",
    customerId: load?.customerId || "",
    customerName: load?.customerName || "",
    customerRef: load?.customerRef || "",
    driverId: load?.driverId || "",
    driverName: load?.driverName || "",
    status: load?.status || "assigned",
    originCity: load?.originCity || "",
    originState: load?.originState || "",
    destinationCity: load?.destinationCity || "",
    destinationState: load?.destinationState || "",
    pickupDate: load?.pickupDate ? load.pickupDate.slice(0, 10) : "",
    deliveryDate: load?.deliveryDate ? load.deliveryDate.slice(0, 10) : "",
    rate: load?.rate ?? "",
    miles: load?.miles ?? "",
    commodity: load?.commodity || "",
    weight: load?.weight || "",
    notes: load?.notes || "",
    hasBol: Boolean(load?.hasBol),
    hasPod: Boolean(load?.hasPod),
    hasDriverSignature: Boolean(load?.hasDriverSignature),
    hasReceiverSignature: Boolean(load?.hasReceiverSignature),
  };
}

function InfoPill({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className="mt-1 text-sm font-semibold text-slate-900">{value || "—"}</div>
    </div>
  );
}

export default function LoadDetailDrawer({
  load,
  open,
  onOpenChange,
  onSaved,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(buildForm(load));
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(buildForm(load));
    setIsEditing(false);
    setSaving(false);
    setError("");
  }, [load, open]);

  const docsComplete = useMemo(() => {
    return (
      form.hasBol &&
      form.hasPod &&
      form.hasDriverSignature &&
      form.hasReceiverSignature
    );
  }, [form]);

  if (!load) return null;

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    try {
      setSaving(true);
      setError("");

      await loadsRepository.updateLoad(load.id, {
        ...form,
        rate: form.rate,
        miles: form.miles,
      });

      setIsEditing(false);
      setSaving(false);
      onSaved?.();
    } catch (saveError) {
      setSaving(false);
      setError(saveError?.message || "Unable to save load.");
    }
  }

  function cancelEdit() {
    setForm(buildForm(load));
    setIsEditing(false);
    setError("");
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-[980px]">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Load Detail
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-500">
                  Load
                </div>
                <h2 className="mt-1 text-2xl font-semibold text-slate-950">
                  #{load.loadNumber || "—"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {load.customerName || "No customer"} • {load.driverName || "Unassigned"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!isEditing ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditing(true)}
                    className="gap-2"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit Load
                  </Button>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={cancelEdit}
                      className="gap-2"
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      onClick={handleSave}
                      disabled={saving}
                      className="gap-2"
                    >
                      {saving ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      Save
                    </Button>
                  </>
                )}
              </div>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <InfoPill
                icon={User}
                label="Driver"
                value={load.driverName || "Unassigned"}
              />
              <InfoPill
                icon={MapPin}
                label="Route"
                value={`${[load.originCity, load.originState].filter(Boolean).join(", ")} → ${[load.destinationCity, load.destinationState].filter(Boolean).join(", ")}`}
              />
              <InfoPill
                icon={CalendarDays}
                label="Pickup"
                value={formatDate(load.pickupDate)}
              />
              <InfoPill
                icon={FileCheck}
                label="Docs"
                value={docsComplete ? "Complete" : "Missing items"}
              />
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-900">Core Load Data</h3>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Load Number
                    </label>
                    <Input
                      value={form.loadNumber}
                      onChange={(e) => updateField("loadNumber", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) => updateField("status", e.target.value)}
                      disabled={!isEditing}
                      className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 disabled:bg-slate-50"
                    >
                      {STATUSES.map((status) => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Customer ID
                    </label>
                    <Input
                      value={form.customerId}
                      onChange={(e) => updateField("customerId", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Customer Name
                    </label>
                    <Input
                      value={form.customerName}
                      onChange={(e) => updateField("customerName", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Driver ID
                    </label>
                    <Input
                      value={form.driverId}
                      onChange={(e) => updateField("driverId", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Driver Name
                    </label>
                    <Input
                      value={form.driverName}
                      onChange={(e) => updateField("driverName", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Customer Ref
                    </label>
                    <Input
                      value={form.customerRef}
                      onChange={(e) => updateField("customerRef", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Commodity
                    </label>
                    <Input
                      value={form.commodity}
                      onChange={(e) => updateField("commodity", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Weight
                    </label>
                    <Input
                      value={form.weight}
                      onChange={(e) => updateField("weight", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Rate
                    </label>
                    <Input
                      type="number"
                      value={form.rate}
                      onChange={(e) => updateField("rate", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Miles
                    </label>
                    <Input
                      type="number"
                      value={form.miles}
                      onChange={(e) => updateField("miles", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-900">Route & Timing</h3>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Origin City
                    </label>
                    <Input
                      value={form.originCity}
                      onChange={(e) => updateField("originCity", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Origin State
                    </label>
                    <Input
                      value={form.originState}
                      onChange={(e) => updateField("originState", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Destination City
                    </label>
                    <Input
                      value={form.destinationCity}
                      onChange={(e) => updateField("destinationCity", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Destination State
                    </label>
                    <Input
                      value={form.destinationState}
                      onChange={(e) => updateField("destinationState", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Pickup Date
                    </label>
                    <Input
                      type="date"
                      value={form.pickupDate}
                      onChange={(e) => updateField("pickupDate", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Delivery Date
                    </label>
                    <Input
                      type="date"
                      value={form.deliveryDate}
                      onChange={(e) => updateField("deliveryDate", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-900">Documents & Signatures</h3>

                <div className="mt-4 space-y-3">
                  <label className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-3 text-sm">
                    <span>Bill of Lading (BOL)</span>
                    <input
                      type="checkbox"
                      checked={form.hasBol}
                      onChange={(e) => updateField("hasBol", e.target.checked)}
                      disabled={!isEditing}
                    />
                  </label>

                  <label className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-3 text-sm">
                    <span>Proof of Delivery (POD)</span>
                    <input
                      type="checkbox"
                      checked={form.hasPod}
                      onChange={(e) => updateField("hasPod", e.target.checked)}
                      disabled={!isEditing}
                    />
                  </label>

                  <label className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-3 text-sm">
                    <span>Driver Signature</span>
                    <input
                      type="checkbox"
                      checked={form.hasDriverSignature}
                      onChange={(e) => updateField("hasDriverSignature", e.target.checked)}
                      disabled={!isEditing}
                    />
                  </label>

                  <label className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-3 text-sm">
                    <span>Receiver Signature</span>
                    <input
                      type="checkbox"
                      checked={form.hasReceiverSignature}
                      onChange={(e) => updateField("hasReceiverSignature", e.target.checked)}
                      disabled={!isEditing}
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-900">Notes</h3>
                <textarea
                  value={form.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  disabled={!isEditing}
                  className="mt-4 min-h-[180px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 disabled:bg-slate-50"
                  placeholder="Internal notes, instructions, exception context..."
                />
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 text-amber-700">
                  <AlertTriangle className="h-4 w-4" />
                  <h3 className="text-sm font-semibold">Operational Summary</h3>
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <div>Issues on load: <span className="font-semibold text-slate-900">{load.issueCount || 0}</span></div>
                  <div>Last updated: <span className="font-semibold text-slate-900">{formatDate(load.updatedAt)}</span></div>
                  <div>Created: <span className="font-semibold text-slate-900">{formatDate(load.createdAt)}</span></div>
                </div>
              </div>
            </div>
          </div>

          {error ? (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}