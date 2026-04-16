// src/components/loads/CreateLoadModal.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Loader2, Save, Truck } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loadsRepository } from "@/repositories/loadsRepository";

const INITIAL_FORM = {
  loadNumber: "",
  customerId: "",
  customerName: "",
  driverId: "",
  driverName: "",
  originCity: "",
  originState: "",
  destinationCity: "",
  destinationState: "",
  pickupDate: "",
  deliveryDate: "",
  status: "assigned",
  rate: "",
  miles: "",
};

export default function CreateLoadModal({
  open,
  onOpenChange,
  prefillCustomerId = "",
  prefillCustomerName = "",
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setForm({
      ...INITIAL_FORM,
      customerId: prefillCustomerId || "",
      customerName: prefillCustomerName || "",
    });
    setSaving(false);
    setError("");
  }, [open, prefillCustomerId, prefillCustomerName]);

  const isValid = useMemo(() => {
    return Boolean(
      form.loadNumber.trim() &&
        form.customerName.trim() &&
        form.originCity.trim() &&
        form.destinationCity.trim(),
    );
  }, [form]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!isValid || saving) return;

    try {
      setSaving(true);
      setError("");

      await loadsRepository.createLoad({
        loadNumber: form.loadNumber.trim(),
        customerId: form.customerId.trim(),
        customerName: form.customerName.trim(),
        driverId: form.driverId.trim(),
        driverName: form.driverName.trim(),
        originCity: form.originCity.trim(),
        originState: form.originState.trim(),
        destinationCity: form.destinationCity.trim(),
        destinationState: form.destinationState.trim(),
        pickupDate: form.pickupDate || null,
        deliveryDate: form.deliveryDate || null,
        status: form.status || "assigned",
        rate: form.rate === "" ? null : Number(form.rate),
        miles: form.miles === "" ? null : Number(form.miles),
        hasBol: false,
        hasPod: false,
        hasDriverSignature: false,
        hasReceiverSignature: false,
        issueCount: 0,
      });

      onOpenChange(false);
    } catch (submitError) {
      setError(submitError?.message || "Unable to create load.");
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Create Load
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Load Number *
              </label>
              <Input
                value={form.loadNumber}
                onChange={(e) => updateField("loadNumber", e.target.value)}
                placeholder="DSM-2869"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-500"
              >
                <option value="assigned">Assigned</option>
                <option value="at_pickup">At Pickup</option>
                <option value="in_transit">In Transit</option>
                <option value="at_delivery">At Delivery</option>
                <option value="delivered">Delivered</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Customer ID
              </label>
              <Input
                value={form.customerId}
                onChange={(e) => updateField("customerId", e.target.value)}
                placeholder="Customer doc id"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Customer Name *
              </label>
              <Input
                value={form.customerName}
                onChange={(e) => updateField("customerName", e.target.value)}
                placeholder="Customer name"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Driver ID
              </label>
              <Input
                value={form.driverId}
                onChange={(e) => updateField("driverId", e.target.value)}
                placeholder="Driver doc id"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Driver Name
              </label>
              <Input
                value={form.driverName}
                onChange={(e) => updateField("driverName", e.target.value)}
                placeholder="Assigned driver"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Origin City *
              </label>
              <Input
                value={form.originCity}
                onChange={(e) => updateField("originCity", e.target.value)}
                placeholder="Houston"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Origin State
              </label>
              <Input
                value={form.originState}
                onChange={(e) => updateField("originState", e.target.value)}
                placeholder="TX"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Destination City *
              </label>
              <Input
                value={form.destinationCity}
                onChange={(e) => updateField("destinationCity", e.target.value)}
                placeholder="Dallas"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Destination State
              </label>
              <Input
                value={form.destinationState}
                onChange={(e) => updateField("destinationState", e.target.value)}
                placeholder="TX"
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
                placeholder="2500"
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
                placeholder="240"
              />
            </div>
          </div>

          {error ? (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!isValid || saving} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Create Load
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}