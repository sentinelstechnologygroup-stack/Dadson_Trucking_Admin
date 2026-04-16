// src/components/drivers/DriverComplianceTracker.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Edit3, FileText, PlusCircle, Save } from "lucide-react";
import {
  DRIVER_COMPLIANCE_DEFINITIONS,
  buildDriverComplianceSummary,
  evaluateComplianceRecord,
  formatShortDate,
} from "@/utils/complianceEvaluator";
import { driverComplianceRepository } from "@/repositories/fleetops/driverComplianceRepository";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function StatusChip({ status }) {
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
        : status === "current"
          ? "Current"
          : status === "expired"
            ? "Expired"
            : "Missing";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>
      {label}
    </span>
  );
}

function buildForm(record, fallbackDefinition) {
  return {
    id: record?.id || "",
    type: record?.type || fallbackDefinition?.type || "",
    label: record?.label || fallbackDefinition?.label || "",
    scopeType: record?.scopeType || "global",
    customerId: record?.customerId || "",
    customerName: record?.customerName || "",
    issueDate: record?.issueDate ? record.issueDate.slice(0, 10) : "",
    effectiveDate: record?.effectiveDate ? record.effectiveDate.slice(0, 10) : "",
    expirationDate: record?.expirationDate ? record.expirationDate.slice(0, 10) : "",
    completedAt: record?.completedAt ? record.completedAt.slice(0, 10) : "",
    dueDate: record?.dueDate ? record.dueDate.slice(0, 10) : "",
    recurring: Boolean(record?.recurring ?? fallbackDefinition?.recurring),
    recurrenceDays: Number(record?.recurrenceDays ?? fallbackDefinition?.recurrenceDays ?? 0),
    reviewerStatus: record?.reviewerStatus || "unreviewed",
    reviewerNotes: record?.reviewerNotes || "",
    fileName: record?.fileName || "",
    fileUrl: record?.fileUrl || "",
    notes: record?.notes || "",
  };
}

export default function DriverComplianceTracker({
  driver,
  records = [],
  onSummaryChange,
}) {
  const [editingRecord, setEditingRecord] = useState(null);
  const [isCreateClientTrainingOpen, setIsCreateClientTrainingOpen] = useState(false);
  const [clientTrainingForm, setClientTrainingForm] = useState({
    customerName: "",
    customerId: "",
    label: "",
    recurrenceDays: 365,
  });

  const mergedRows = useMemo(() => {
    const base = DRIVER_COMPLIANCE_DEFINITIONS.map((definition) => {
      const match = records.find(
        (record) => record.type === definition.type && record.scopeType === "global",
      );
      return {
        definition,
        record: match || null,
        evaluation: evaluateComplianceRecord(match),
      };
    });

    const clientRows = records
      .filter((record) => record.type === "client_specific_training")
      .map((record) => ({
        definition: null,
        record,
        evaluation: evaluateComplianceRecord(record),
      }));

    return [...base, ...clientRows];
  }, [records]);

  const summary = useMemo(() => buildDriverComplianceSummary(records), [records]);

  useEffect(() => {
    onSummaryChange?.(summary);
  }, [summary, onSummaryChange]);

  async function handleSaveRecord() {
    if (!editingRecord?.id) return;

    await driverComplianceRepository.updateComplianceRecord(editingRecord.id, {
      issueDate: editingRecord.issueDate || null,
      effectiveDate: editingRecord.effectiveDate || null,
      expirationDate: editingRecord.expirationDate || null,
      completedAt: editingRecord.completedAt || null,
      dueDate: editingRecord.dueDate || null,
      recurring: Boolean(editingRecord.recurring),
      recurrenceDays: Number(editingRecord.recurrenceDays || 0),
      reviewerStatus: editingRecord.reviewerStatus || "unreviewed",
      reviewerNotes: editingRecord.reviewerNotes || "",
      fileName: editingRecord.fileName || "",
      fileUrl: editingRecord.fileUrl || "",
      notes: editingRecord.notes || "",
      customerId: editingRecord.customerId || "",
      customerName: editingRecord.customerName || "",
    });

    setEditingRecord(null);
  }

  async function handleCreateClientTraining() {
    await driverComplianceRepository.createClientSpecificTraining({
      driver,
      customerId: clientTrainingForm.customerId,
      customerName: clientTrainingForm.customerName,
      label: clientTrainingForm.label,
      recurrenceDays: Number(clientTrainingForm.recurrenceDays || 365),
    });

    setClientTrainingForm({
      customerName: "",
      customerId: "",
      label: "",
      recurrenceDays: 365,
    });
    setIsCreateClientTrainingOpen(false);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">DOT Compliance Tracking</h3>
            <p className="mt-1 text-xs text-slate-500">
              Missing: {summary.missingCount} • Expired: {summary.expiredCount} • Expiring Soon: {summary.expiringSoonCount}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => setIsCreateClientTrainingOpen(true)}
          >
            <PlusCircle className="h-4 w-4" />
            Client Training
          </Button>
        </div>

        <div className="space-y-3 p-4">
          {mergedRows.map(({ definition, record, evaluation }) => {
            const label = record?.label || definition?.label || "Compliance Item";
            const definitionForEdit =
              definition ||
              DRIVER_COMPLIANCE_DEFINITIONS.find((item) => item.type === record?.type) ||
              null;

            return (
              <div
                key={record?.id || definition?.type}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-400" />
                    <span className="truncate text-sm font-medium text-slate-900">{label}</span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Due: {formatShortDate(evaluation.dueDate)}
                    {record?.customerName ? ` • ${record.customerName}` : ""}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <StatusChip status={evaluation.status} />
                  <button
                    type="button"
                    className="text-blue-600 hover:text-blue-800"
                    onClick={() =>
                      setEditingRecord(buildForm(record, definitionForEdit))
                    }
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Dialog open={Boolean(editingRecord)} onOpenChange={() => setEditingRecord(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Compliance Record</DialogTitle>
          </DialogHeader>

          {editingRecord ? (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Label
                </label>
                <input
                  value={editingRecord.label}
                  disabled
                  className="h-10 w-full rounded-md border border-slate-200 bg-slate-50 px-3 text-sm"
                />
              </div>

              {editingRecord.scopeType === "customer" ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Customer Name
                    </label>
                    <input
                      value={editingRecord.customerName}
                      onChange={(e) =>
                        setEditingRecord((prev) => ({ ...prev, customerName: e.target.value }))
                      }
                      className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Customer ID
                    </label>
                    <input
                      value={editingRecord.customerId}
                      onChange={(e) =>
                        setEditingRecord((prev) => ({ ...prev, customerId: e.target.value }))
                      }
                      className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                    />
                  </div>
                </div>
              ) : null}

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={editingRecord.issueDate}
                    onChange={(e) =>
                      setEditingRecord((prev) => ({ ...prev, issueDate: e.target.value }))
                    }
                    className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Effective Date
                  </label>
                  <input
                    type="date"
                    value={editingRecord.effectiveDate}
                    onChange={(e) =>
                      setEditingRecord((prev) => ({ ...prev, effectiveDate: e.target.value }))
                    }
                    className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Expiration Date
                  </label>
                  <input
                    type="date"
                    value={editingRecord.expirationDate}
                    onChange={(e) =>
                      setEditingRecord((prev) => ({ ...prev, expirationDate: e.target.value }))
                    }
                    className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Completed At
                  </label>
                  <input
                    type="date"
                    value={editingRecord.completedAt}
                    onChange={(e) =>
                      setEditingRecord((prev) => ({ ...prev, completedAt: e.target.value }))
                    }
                    className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Recurrence Days
                  </label>
                  <input
                    type="number"
                    value={editingRecord.recurrenceDays}
                    onChange={(e) =>
                      setEditingRecord((prev) => ({ ...prev, recurrenceDays: e.target.value }))
                    }
                    className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Reviewer Status
                  </label>
                  <select
                    value={editingRecord.reviewerStatus}
                    onChange={(e) =>
                      setEditingRecord((prev) => ({ ...prev, reviewerStatus: e.target.value }))
                    }
                    className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="unreviewed">Unreviewed</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    File Name
                  </label>
                  <input
                    value={editingRecord.fileName}
                    onChange={(e) =>
                      setEditingRecord((prev) => ({ ...prev, fileName: e.target.value }))
                    }
                    className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    File URL
                  </label>
                  <input
                    value={editingRecord.fileUrl}
                    onChange={(e) =>
                      setEditingRecord((prev) => ({ ...prev, fileUrl: e.target.value }))
                    }
                    className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Reviewer Notes
                </label>
                <textarea
                  value={editingRecord.reviewerNotes}
                  onChange={(e) =>
                    setEditingRecord((prev) => ({ ...prev, reviewerNotes: e.target.value }))
                  }
                  className="min-h-[90px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 border-t pt-4">
                <Button variant="outline" onClick={() => setEditingRecord(null)}>
                  Cancel
                </Button>
                <Button className="gap-2" onClick={handleSaveRecord}>
                  <Save className="h-4 w-4" />
                  Save Record
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={isCreateClientTrainingOpen}
        onOpenChange={setIsCreateClientTrainingOpen}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Client Specific Training</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Customer Name
              </label>
              <input
                value={clientTrainingForm.customerName}
                onChange={(e) =>
                  setClientTrainingForm((prev) => ({ ...prev, customerName: e.target.value }))
                }
                className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Customer ID
              </label>
              <input
                value={clientTrainingForm.customerId}
                onChange={(e) =>
                  setClientTrainingForm((prev) => ({ ...prev, customerId: e.target.value }))
                }
                className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Label
              </label>
              <input
                value={clientTrainingForm.label}
                onChange={(e) =>
                  setClientTrainingForm((prev) => ({ ...prev, label: e.target.value }))
                }
                placeholder="Client Training — Walmart DC Safety"
                className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Recurrence Days
              </label>
              <input
                type="number"
                value={clientTrainingForm.recurrenceDays}
                onChange={(e) =>
                  setClientTrainingForm((prev) => ({ ...prev, recurrenceDays: e.target.value }))
                }
                className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 border-t pt-4">
              <Button variant="outline" onClick={() => setIsCreateClientTrainingOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateClientTraining}>Create</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}