// src/components/customers/CustomerDetailPanel.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  FileText,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  Truck,
  Wallet,
  XCircle,
  Plus,
} from "lucide-react";
import { customersRepository } from "@/repositories/customersRepository";
import { loadsRepository } from "@/repositories/loadsRepository";
import { documentsRepository } from "@/repositories/documentsRepository";
import { settlementsRepository } from "@/repositories/settlementsRepository";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

function StatusBadge({ status }) {
  const value = String(status || "active").toLowerCase();

  const styles =
    value === "inactive"
      ? "bg-slate-100 text-slate-600"
      : value === "pending"
        ? "bg-amber-50 text-amber-700"
        : "bg-blue-50 text-blue-700";

  return (
    <span className={`inline-flex items-center rounded-full px-2 py-1 text-[11px] font-medium ${styles}`}>
      {value}
    </span>
  );
}

function buildForm(customer) {
  return {
    companyName: customer?.companyName || "",
    contactName: customer?.contactName || "",
    phone: customer?.phone || "",
    email: customer?.email || "",
    billingAddress: customer?.billingAddress || "",
    city: customer?.city || "",
    state: customer?.state || "",
    zip: customer?.zip || "",
    preferredPaymentTerms: customer?.preferredPaymentTerms || "",
    contractInformation: customer?.contractInformation || "",
    notes: customer?.notes || "",
    status: customer?.status || "active",
  };
}

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString();
}

function EmptyState({ icon: Icon, title, body }) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
      <div className="rounded-full bg-white p-3 shadow-sm">
        <Icon className="h-5 w-5 text-slate-500" />
      </div>
      <h4 className="mt-3 text-sm font-semibold text-slate-900">{title}</h4>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{body}</p>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition ${
        active
          ? "bg-slate-900 text-white"
          : "bg-white text-slate-600 hover:bg-slate-100"
      }`}
    >
      <Icon className="h-4 w-4" />
      {children}
    </button>
  );
}

export default function CustomerDetailPanel({
  customer,
  open,
  onOpenChange,
  onCreateLoad,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(buildForm(customer));
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const [loads, setLoads] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [settlements, setSettlements] = useState([]);

  useEffect(() => {
    setForm(buildForm(customer));
    setIsEditing(false);
    setSaving(false);
    setError("");
    setActiveTab("overview");
  }, [customer, open]);

  useEffect(() => {
    if (!open || !customer?.id) return undefined;

    const unsubLoads =
      loadsRepository?.subscribeLoadsByCustomer?.(customer.id, setLoads) || null;
    const unsubDocs =
      documentsRepository?.subscribeDocumentsByCustomer?.(customer.id, setDocuments) || null;
    const unsubSettlements =
      settlementsRepository?.subscribeSettlementsByCustomer?.(customer.id, setSettlements) || null;

    return () => {
      unsubLoads?.();
      unsubDocs?.();
      unsubSettlements?.();
    };
  }, [open, customer?.id]);

  const summary = useMemo(() => {
    const activeLoads = loads.filter((load) =>
      ["assigned", "at_pickup", "in_transit", "at_delivery"].includes(load.status),
    ).length;

    const deliveredLoads = loads.filter((load) =>
      ["delivered", "pod_complete", "closed"].includes(load.status),
    ).length;

    const pendingDocs = documents.filter((doc) =>
      ["pending", "needs_review", "rejected"].includes(doc.status),
    ).length;

    const pendingSettlements = settlements.filter(
      (settlement) => settlement.status === "pending",
    ).length;

    return {
      activeLoads,
      deliveredLoads,
      pendingDocs,
      pendingSettlements,
    };
  }, [loads, documents, settlements]);

  if (!customer) return null;

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    try {
      setSaving(true);
      setError("");

      await customersRepository.updateCustomer(customer.id, {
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
      });

      setIsEditing(false);
      setSaving(false);
    } catch (saveError) {
      setError(saveError?.message || "Unable to save customer changes.");
      setSaving(false);
    }
  }

  function handleCancelEdit() {
    setForm(buildForm(customer));
    setIsEditing(false);
    setError("");
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-[980px]">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Customer Details
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {customer.companyName || "Unnamed customer"}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {customer.contactName || "No primary contact"}
                </p>
                <div className="mt-2">
                  <StatusBadge status={customer.status} />
                </div>

                <div className="mt-4 grid gap-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-slate-400" />
                    {customer.phone || "—"}
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-slate-400" />
                    {customer.email || "—"}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {[customer.city, customer.state].filter(Boolean).join(", ") || "—"}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 lg:items-end">
                <Button
                  type="button"
                  className="gap-2"
                  onClick={() =>
                    onCreateLoad?.({
                      customerId: customer.id,
                      customerName: customer.companyName,
                    })
                  }
                >
                  <Plus className="h-4 w-4" />
                  Create New Load
                </Button>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-slate-50 p-3">
                    <div className="text-slate-500">Active Loads</div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">
                      {summary.activeLoads}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <div className="text-slate-500">Delivered</div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">
                      {summary.deliveredLoads}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <div className="text-slate-500">Pending Docs</div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">
                      {summary.pendingDocs}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <div className="text-slate-500">Pending Settlements</div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">
                      {summary.pendingSettlements}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <TabButton
              active={activeTab === "overview"}
              onClick={() => setActiveTab("overview")}
              icon={Building2}
            >
              Overview
            </TabButton>
            <TabButton
              active={activeTab === "loads"}
              onClick={() => setActiveTab("loads")}
              icon={Truck}
            >
              Loads
            </TabButton>
            <TabButton
              active={activeTab === "documents"}
              onClick={() => setActiveTab("documents")}
              icon={FileText}
            >
              Documents
            </TabButton>
            <TabButton
              active={activeTab === "settlements"}
              onClick={() => setActiveTab("settlements")}
              icon={Wallet}
            >
              Settlements
            </TabButton>
          </div>

          {activeTab === "overview" ? (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">
                  Account Information
                </h3>

                {!isEditing ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-2"
                    onClick={() => setIsEditing(true)}
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                ) : (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancelEdit}
                      className="gap-2"
                    >
                      <XCircle className="h-4 w-4" />
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      onClick={handleSave}
                      disabled={saving}
                      className="gap-2"
                    >
                      <Save className="h-4 w-4" />
                      Save
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Company Name
                  </label>
                  <Input
                    value={form.companyName}
                    onChange={(e) => updateField("companyName", e.target.value)}
                    disabled={!isEditing}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Contact Name
                  </label>
                  <Input
                    value={form.contactName}
                    onChange={(e) => updateField("contactName", e.target.value)}
                    disabled={!isEditing}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Phone
                    </label>
                    <Input
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Email
                    </label>
                    <Input
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Billing Address
                  </label>
                  <Input
                    value={form.billingAddress}
                    onChange={(e) => updateField("billingAddress", e.target.value)}
                    disabled={!isEditing}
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
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      State
                    </label>
                    <Input
                      value={form.state}
                      onChange={(e) => updateField("state", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      ZIP
                    </label>
                    <Input
                      value={form.zip}
                      onChange={(e) => updateField("zip", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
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
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Preferred Payment Terms
                  </label>
                  <Input
                    value={form.preferredPaymentTerms}
                    onChange={(e) => updateField("preferredPaymentTerms", e.target.value)}
                    disabled={!isEditing}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Contract Information
                  </label>
                  <textarea
                    value={form.contractInformation}
                    onChange={(e) => updateField("contractInformation", e.target.value)}
                    disabled={!isEditing}
                    className="min-h-[90px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Notes
                  </label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => updateField("notes", e.target.value)}
                    disabled={!isEditing}
                    className="min-h-[90px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 disabled:bg-slate-50"
                  />
                </div>
              </div>

              {error ? (
                <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </div>
              ) : null}
            </div>
          ) : null}

          {activeTab === "loads" ? (
            <div className="rounded-xl border border-slate-200 bg-white">
              <div className="border-b px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-900">Related Loads</h3>
              </div>

              {loads.length === 0 ? (
                <div className="p-4">
                  <EmptyState
                    icon={Truck}
                    title="No loads for this customer"
                    body="Loads created for this customer will appear here."
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Load #</th>
                        <th className="px-4 py-3 font-medium">Driver</th>
                        <th className="px-4 py-3 font-medium">Route</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Pickup</th>
                        <th className="px-4 py-3 font-medium">Delivery</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loads.map((load) => (
                        <tr key={load.id} className="border-t border-slate-100 text-sm">
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {load.loadNumber || "—"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {load.driverName || "Unassigned"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {[load.originCity, load.originState].filter(Boolean).join(", ")}
                            {" → "}
                            {[load.destinationCity, load.destinationState].filter(Boolean).join(", ")}
                          </td>
                          <td className="px-4 py-3 text-slate-600">{load.status || "—"}</td>
                          <td className="px-4 py-3 text-slate-600">
                            {formatDate(load.pickupDate)}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {formatDate(load.deliveryDate)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}

          {activeTab === "documents" ? (
            <div className="rounded-xl border border-slate-200 bg-white">
              <div className="border-b px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-900">Related Documents</h3>
              </div>

              {documents.length === 0 ? (
                <div className="p-4">
                  <EmptyState
                    icon={FileText}
                    title="No documents for this customer"
                    body="Uploaded BOL, POD, and related paperwork will appear here."
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Type</th>
                        <th className="px-4 py-3 font-medium">Load #</th>
                        <th className="px-4 py-3 font-medium">Driver</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">File</th>
                        <th className="px-4 py-3 font-medium">Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {documents.map((doc) => (
                        <tr key={doc.id} className="border-t border-slate-100 text-sm">
                          <td className="px-4 py-3 text-slate-900">{doc.type || "—"}</td>
                          <td className="px-4 py-3 text-slate-600">{doc.loadNumber || "—"}</td>
                          <td className="px-4 py-3 text-slate-600">{doc.driverName || "—"}</td>
                          <td className="px-4 py-3 text-slate-600">{doc.status || "—"}</td>
                          <td className="px-4 py-3 text-slate-600">{doc.fileName || "—"}</td>
                          <td className="px-4 py-3 text-slate-600">
                            {formatDate(doc.updatedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}

          {activeTab === "settlements" ? (
            <div className="rounded-xl border border-slate-200 bg-white">
              <div className="border-b px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-900">Related Settlements</h3>
              </div>

              {settlements.length === 0 ? (
                <div className="p-4">
                  <EmptyState
                    icon={Wallet}
                    title="No settlements for this customer"
                    body="Settlement records tied to this customer's loads will appear here."
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Load #</th>
                        <th className="px-4 py-3 font-medium">Driver</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Gross</th>
                        <th className="px-4 py-3 font-medium">Net</th>
                        <th className="px-4 py-3 font-medium">Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {settlements.map((settlement) => (
                        <tr key={settlement.id} className="border-t border-slate-100 text-sm">
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {settlement.loadNumber || "—"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {settlement.driverName || "—"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {settlement.status || "—"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {typeof settlement.grossAmount === "number"
                              ? `$${settlement.grossAmount.toFixed(2)}`
                              : "—"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {typeof settlement.netAmount === "number"
                              ? `$${settlement.netAmount.toFixed(2)}`
                              : "—"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {formatDate(settlement.updatedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}