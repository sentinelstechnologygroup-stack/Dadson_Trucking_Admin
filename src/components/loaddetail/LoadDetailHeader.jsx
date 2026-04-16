import { useState } from "react";
import {
  Pencil, UserCog, FileSearch, CheckCircle2, AlertTriangle,
  Flag, XCircle, ChevronDown, Save, X
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import { format } from "date-fns";

const ALL_STATUSES = [
  "draft","assigned","at_pickup","in_transit","at_delivery",
  "delivered","awaiting_docs","needs_review","pod_complete",
  "closed","exception","cancelled"
];

const STATUS_LABELS = {
  draft:"Draft", assigned:"Assigned", at_pickup:"At Pickup", in_transit:"In Transit",
  at_delivery:"At Delivery", delivered:"Delivered", awaiting_docs:"Awaiting Docs",
  needs_review:"Needs Review", pod_complete:"POD Complete", closed:"Closed",
  exception:"Exception", cancelled:"Cancelled"
};

export default function LoadDetailHeader({ load, onUpdateLoad }) {
  const [editingStatus, setEditingStatus] = useState(false);
  const [editMode, setEditMode]           = useState(false);
  const [form, setForm]                   = useState({
    customer_name: load.customer_name || "",
    customer_ref:  load.customer_ref  || "",
    commodity:     load.commodity     || "",
    weight:        load.weight        || "",
    rate:          load.rate          || "",
    miles:         load.miles         || "",
  });

  const handleSave = async () => {
    await onUpdateLoad(form);
    setEditMode(false);
  };

  const handleStatusChange = async (status) => {
    setEditingStatus(false);
    await onUpdateLoad({ status });
  };

  const isException = load.status === "exception";
  const isCancelled = load.status === "cancelled";

  return (
    <div className={`bg-white border rounded-lg overflow-hidden ${isException ? "border-red-300" : isCancelled ? "border-slate-200" : "border-slate-200"}`}>
      {/* Exception banner */}
      {isException && (
        <div className="bg-red-50 border-b border-red-200 px-5 py-2.5 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span className="text-sm font-semibold text-red-700">Exception Reported — This load requires immediate attention</span>
        </div>
      )}

      <div className="px-6 py-5">
        {/* Top row */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900 font-mono">#{load.load_number}</h1>

            {/* Status pill with dropdown */}
            <div className="relative">
              <button
                onClick={() => setEditingStatus(v => !v)}
                className="flex items-center gap-1.5 cursor-pointer"
              >
                <StatusBadge status={load.status} />
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>
              {editingStatus && (
                <div className="absolute top-full left-0 mt-1 z-30 bg-white border border-slate-200 rounded-lg shadow-lg py-1 min-w-[180px]">
                  {ALL_STATUSES.map(s => (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(s)}
                      className={`flex items-center gap-2 w-full px-3 py-1.5 text-sm hover:bg-slate-50 text-left ${s === load.status ? "font-semibold text-blue-700" : "text-slate-700"}`}
                    >
                      {STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {load.issue_count > 0 && (
              <span className="flex items-center gap-1 text-xs font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                <AlertTriangle className="w-3 h-3" /> {load.issue_count} Issue{load.issue_count !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {!editMode ? (
              <button
                onClick={() => setEditMode(true)}
                className="flex items-center gap-1.5 h-8 px-3 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit Load
              </button>
            ) : (
              <>
                <button onClick={handleSave} className="flex items-center gap-1.5 h-8 px-3 bg-blue-600 text-white rounded-md text-xs font-semibold hover:bg-blue-700 transition-colors">
                  <Save className="w-3.5 h-3.5" /> Save
                </button>
                <button onClick={() => setEditMode(false)} className="flex items-center gap-1.5 h-8 px-3 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              </>
            )}
            {load.status !== "exception" && (
              <button
                onClick={() => onUpdateLoad({ status: "exception" })}
                className="flex items-center gap-1.5 h-8 px-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-600 hover:bg-red-100 transition-colors"
              >
                <Flag className="w-3.5 h-3.5" /> Flag Exception
              </button>
            )}
            {load.status === "exception" && (
              <button
                onClick={() => onUpdateLoad({ status: "needs_review" })}
                className="flex items-center gap-1.5 h-8 px-3 bg-emerald-50 border border-emerald-200 rounded-md text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Resolve Exception
              </button>
            )}
          </div>
        </div>

        {/* Info grid */}
        <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {editMode ? (
            <>
              {[
                { label: "Customer / Broker", key: "customer_name", placeholder: "Customer name" },
                { label: "Customer Ref #",    key: "customer_ref",  placeholder: "REF-12345" },
                { label: "Commodity",         key: "commodity",     placeholder: "Dry goods, produce…" },
                { label: "Weight (lbs)",      key: "weight",        placeholder: "42000", type: "number" },
                { label: "Rate ($)",          key: "rate",          placeholder: "2400.00", type: "number" },
                { label: "Miles",             key: "miles",         placeholder: "480", type: "number" },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{f.label}</label>
                  <input
                    type={f.type || "text"}
                    value={form[f.key]}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded text-sm text-slate-800 outline-none focus:border-blue-400"
                  />
                </div>
              ))}
            </>
          ) : (
            <>
              <InfoCell label="Customer / Broker"  value={load.customer_name} />
              <InfoCell label="Customer Ref #"     value={load.customer_ref}  mono />
              <InfoCell label="Commodity"          value={load.commodity} />
              <InfoCell label="Weight"             value={load.weight ? `${load.weight.toLocaleString()} lbs` : null} />
              <InfoCell label="Rate"               value={load.rate ? `$${Number(load.rate).toLocaleString("en-US", { minimumFractionDigits: 2 })}` : null} />
              <InfoCell label="Miles"              value={load.miles ? `${load.miles.toLocaleString()} mi` : null} />
              <InfoCell label="Created"            value={format(new Date(load.created_date), "MMM d, yyyy")} />
              <InfoCell label="Last Updated"       value={format(new Date(load.updated_date), "MMM d, h:mm a")} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoCell({ label, value, mono = false }) {
  return (
    <div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">{label}</p>
      <p className={`text-sm font-medium text-slate-800 ${mono ? "font-mono" : ""} ${!value ? "text-slate-400 italic" : ""}`}>
        {value || "—"}
      </p>
    </div>
  );
}