// src/components/drivers/AddDriverModal.jsx
import React, { useMemo, useState } from "react";
import { UserPlus, Loader2 } from "lucide-react";
import { driversRepository } from "@/repositories/fleetops/driversRepository";
import { driverComplianceRepository } from "@/repositories/fleetops/driverComplianceRepository";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const INITIAL_FORM = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  licenseNumber: "",
  licenseState: "",
  truckNumber: "",
  trailerNumber: "",
  homeBase: "",
  status: "available",
  notes: "",
};

export default function AddDriverModal({ open, onOpenChange }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isValid = useMemo(() => {
    return Boolean(form.firstName.trim() && form.lastName.trim());
  }, [form]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function resetState() {
    setForm(INITIAL_FORM);
    setSaving(false);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!isValid || saving) return;

    try {
      setSaving(true);
      setError("");

      const created = await driversRepository.createDriver({
        ...form,
        companyId: "dadson-dev",
      });

      await driverComplianceRepository.ensureDefaultComplianceRecords({
        id: created.id,
        companyId: "dadson-dev",
        firstName: form.firstName,
        lastName: form.lastName,
      });

      resetState();
      onOpenChange(false);
    } catch (submitError) {
      setSaving(false);
      setError(submitError?.message || "Unable to create driver.");
    }
  }

  function handleClose(nextOpen) {
    onOpenChange(nextOpen);
    if (!nextOpen) resetState();
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-blue-600" />
            Add New Driver
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                First Name *
              </label>
              <Input
                value={form.firstName}
                onChange={(e) => updateField("firstName", e.target.value)}
                placeholder="John"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Last Name *
              </label>
              <Input
                value={form.lastName}
                onChange={(e) => updateField("lastName", e.target.value)}
                placeholder="Smith"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Phone
              </label>
              <Input
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="+1 (555) 000-0000"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Email
              </label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="driver@email.com"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                CDL License #
              </label>
              <Input
                value={form.licenseNumber}
                onChange={(e) => updateField("licenseNumber", e.target.value)}
                placeholder="DL123456"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                License State
              </label>
              <Input
                value={form.licenseState}
                onChange={(e) => updateField("licenseState", e.target.value)}
                placeholder="TX"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Truck #
              </label>
              <Input
                value={form.truckNumber}
                onChange={(e) => updateField("truckNumber", e.target.value)}
                placeholder="T-101"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Trailer #
              </label>
              <Input
                value={form.trailerNumber}
                onChange={(e) => updateField("trailerNumber", e.target.value)}
                placeholder="TR-201"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Home Base
              </label>
              <Input
                value={form.homeBase}
                onChange={(e) => updateField("homeBase", e.target.value)}
                placeholder="Dallas, TX"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Initial Status
              </label>
              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-500"
              >
                <option value="available">Available</option>
                <option value="off_duty">Off Duty</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Notes
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              placeholder="Any relevant notes..."
              className="min-h-[110px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500"
            />
          </div>

          {error ? (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => handleClose(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!isValid || saving} className="gap-2">
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              Add Driver
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}