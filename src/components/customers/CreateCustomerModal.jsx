// src/components/customers/CreateCustomerModal.jsx
import React, { useMemo, useState } from "react";
import { Building2, Loader2, Save } from "lucide-react";
import { customersRepository } from "@/repositories/customersRepository";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const INITIAL_FORM = {
  companyName: "",
  contactName: "",
  phone: "",
  email: "",
  billingAddress: "",
  city: "",
  state: "",
  zip: "",
  preferredPaymentTerms: "",
  contractInformation: "",
  notes: "",
  status: "active",
};

export default function CreateCustomerModal({ open, onOpenChange }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isValid = useMemo(() => {
    return Boolean(form.companyName.trim() && form.contactName.trim());
  }, [form]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function resetForm() {
    setForm(INITIAL_FORM);
    setError("");
    setSaving(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!isValid || saving) return;

    try {
      setSaving(true);
      setError("");

      await customersRepository.createCustomer({
        companyName: form.companyName.trim(),
        contactName: form.contactName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        billingAddress: form.billingAddress.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        zip: form.zip.trim(),
        preferredPaymentTerms: form.preferredPaymentTerms.trim(),
        contractInformation: form.contractInformation.trim(),
        notes: form.notes.trim(),
        status: form.status,
        activeLoadsCount: 0,
        completedLoadsCount: 0,
      });

      resetForm();
      onOpenChange(false);
    } catch (submitError) {
      setError(submitError?.message || "Unable to create customer.");
      setSaving(false);
    }
  }

  function handleOpenChange(nextOpen) {
    onOpenChange(nextOpen);
    if (!nextOpen) resetForm();
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Add New Customer
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Required Information
              </h3>
            </div>

            <div className="grid gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Company Name *
                </label>
                <Input
                  value={form.companyName}
                  onChange={(e) => updateField("companyName", e.target.value)}
                  placeholder="Company name"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Contact Name *
                </label>
                <Input
                  value={form.contactName}
                  onChange={(e) => updateField("contactName", e.target.value)}
                  placeholder="Primary contact name"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Phone
                </label>
                <Input
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="(555) 123-4567"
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
                  placeholder="contact@company.com"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Billing Address
                </label>
                <Input
                  value={form.billingAddress}
                  onChange={(e) => updateField("billingAddress", e.target.value)}
                  placeholder="Street address"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    City
                  </label>
                  <Input
                    value={form.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="City"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    State
                  </label>
                  <Input
                    value={form.state}
                    onChange={(e) => updateField("state", e.target.value)}
                    placeholder="State"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    ZIP
                  </label>
                  <Input
                    value={form.zip}
                    onChange={(e) => updateField("zip", e.target.value)}
                    placeholder="ZIP code"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Optional Information
              </h3>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Preferred Payment Terms
              </label>
              <Input
                value={form.preferredPaymentTerms}
                onChange={(e) => updateField("preferredPaymentTerms", e.target.value)}
                placeholder="e.g., Net 30, Net 60"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Contract Information
              </label>
              <textarea
                value={form.contractInformation}
                onChange={(e) => updateField("contractInformation", e.target.value)}
                placeholder="Contract details, rate agreements, etc."
                className="min-h-[84px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Notes
              </label>
              <textarea
                value={form.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                placeholder="Internal notes, special instructions, etc."
                className="min-h-[84px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500"
              />
            </div>
          </section>

          {error ? (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={!isValid || saving} className="gap-2">
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Create Customer
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}