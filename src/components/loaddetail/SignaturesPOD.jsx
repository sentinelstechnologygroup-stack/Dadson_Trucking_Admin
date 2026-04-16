import { PenLine, User, FileCheck, CheckCircle2, XCircle, ShieldCheck, Shield } from "lucide-react";

export default function SignaturesPOD({ load, onUpdateLoad }) {
  const allComplete =
    load.has_bol &&
    load.has_pod &&
    load.has_driver_signature &&
    load.has_receiver_signature;

  const toggleFlag = (field) => {
    onUpdateLoad({ [field]: !load[field] });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
        <PenLine className="w-4 h-4 text-slate-400" />
        <h2 className="text-sm font-semibold text-slate-900">Signatures &amp; POD Verification</h2>
      </div>

      <div className="p-5 space-y-4">
        {/* All complete banner */}
        {allComplete && (
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-emerald-700">POD Fully Verified</p>
              <p className="text-xs text-emerald-600 mt-0.5">All required signatures and documents are on file</p>
            </div>
          </div>
        )}

        {/* Signature items */}
        <div className="space-y-3">
          <SigItem
            icon={FileCheck}
            label="Bill of Lading (BOL)"
            description="Required before pickup"
            present={load.has_bol}
            onToggle={() => toggleFlag("has_bol")}
          />
          <SigItem
            icon={PenLine}
            label="Driver Signature"
            description="Captured at pickup"
            present={load.has_driver_signature}
            onToggle={() => toggleFlag("has_driver_signature")}
          />
          <SigItem
            icon={User}
            label="Receiver Signature"
            description="Captured at delivery"
            present={load.has_receiver_signature}
            onToggle={() => toggleFlag("has_receiver_signature")}
          />
          <SigItem
            icon={FileCheck}
            label="Proof of Delivery (POD)"
            description="Final delivery confirmation"
            present={load.has_pod}
            onToggle={() => toggleFlag("has_pod")}
          />
        </div>

        {/* POD completeness summary */}
        <div className="border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">POD Completeness</p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${([load.has_bol, load.has_driver_signature, load.has_receiver_signature, load.has_pod].filter(Boolean).length / 4) * 100}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-slate-600">
              {[load.has_bol, load.has_driver_signature, load.has_receiver_signature, load.has_pod].filter(Boolean).length}/4
            </span>
          </div>

          {/* Mark POD complete button */}
          {!allComplete && (
            <button
              onClick={() => onUpdateLoad({
                has_bol: true,
                has_pod: true,
                has_driver_signature: true,
                has_receiver_signature: true,
                status: "pod_complete"
              })}
              className="mt-3 w-full flex items-center justify-center gap-1.5 h-8 bg-emerald-50 border border-emerald-200 rounded-md text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Mark POD Complete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SigItem({ icon: Icon, label, description, present, onToggle }) {
  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${present ? "bg-emerald-50/50 border-emerald-200" : "bg-slate-50 border-slate-200"}`}>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${present ? "bg-emerald-100" : "bg-slate-100"}`}>
        <Icon className={`w-4 h-4 ${present ? "text-emerald-600" : "text-slate-400"}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${present ? "text-emerald-800" : "text-slate-700"}`}>{label}</p>
        <p className="text-xs text-slate-500">{description}</p>
      </div>
      <button
        onClick={onToggle}
        className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
          present ? "bg-emerald-500 hover:bg-emerald-600" : "bg-slate-200 hover:bg-slate-300"
        }`}
        title={present ? "Mark as missing" : "Mark as received"}
      >
        {present
          ? <CheckCircle2 className="w-3.5 h-3.5 text-white" />
          : <XCircle className="w-3.5 h-3.5 text-slate-400" />}
      </button>
    </div>
  );
}