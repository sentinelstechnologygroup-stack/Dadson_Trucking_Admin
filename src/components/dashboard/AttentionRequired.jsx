import { FileWarning, PenLine, User, FileCheck, Upload, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

function AttentionItem({ icon: Icon, label, count, accent, onClick }) {
  if (count === 0) return null;
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 w-full px-4 py-3 rounded-lg border border-orange-100 bg-orange-50 hover:bg-orange-100 transition-colors duration-150 cursor-pointer group"
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${accent}`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1 text-left min-w-0">
        <p className="text-sm font-semibold text-slate-800">{label}</p>
      </div>
      <span className="text-lg font-bold tabular-nums text-orange-700">{count}</span>
      <ArrowRight className="w-4 h-4 text-orange-400 group-hover:text-orange-600 transition-colors" />
    </button>
  );
}

export default function AttentionRequired({ loads = [], documents = [] }) {
  const navigate = useNavigate();

  const missingBOL    = loads.filter(l => !l.has_bol && !["draft","cancelled","closed"].includes(l.status)).length;
  const missingDriverSig = loads.filter(l => !l.has_driver_signature && ["delivered","awaiting_docs","at_delivery"].includes(l.status)).length;
  const missingReceiverSig = loads.filter(l => !l.has_receiver_signature && ["delivered","awaiting_docs"].includes(l.status)).length;
  const incompletePOD = loads.filter(l => !l.has_pod && ["delivered","awaiting_docs"].includes(l.status)).length;
  const pendingReview = documents.filter(d => d.status === "pending").length;

  const total = missingBOL + missingDriverSig + missingReceiverSig + incompletePOD + pendingReview;

  return (
    <div className="bg-white border border-orange-200 rounded-lg">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-orange-100 bg-orange-50 rounded-t-lg">
        <div className="flex items-center gap-2">
          <FileWarning className="w-4 h-4 text-orange-600" />
          <h2 className="text-sm font-semibold text-orange-800">Attention Required</h2>
        </div>
        {total > 0 && (
          <span className="text-xs font-bold text-white bg-orange-500 rounded-full px-2 py-0.5">{total} items</span>
        )}
      </div>
      <div className="p-4 space-y-2">
        {total === 0 ? (
          <div className="py-6 text-center">
            <FileCheck className="w-10 h-10 text-emerald-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-600">All paperwork is up to date</p>
            <p className="text-xs text-slate-400 mt-0.5">No missing documents right now</p>
          </div>
        ) : (
          <>
            <AttentionItem icon={FileWarning}  label="Missing BOL"               count={missingBOL}          accent="bg-red-500"    onClick={() => navigate("/Documents")} />
            <AttentionItem icon={PenLine}      label="Missing Driver Signature"   count={missingDriverSig}    accent="bg-orange-500" onClick={() => navigate("/Documents")} />
            <AttentionItem icon={User}         label="Missing Receiver Signature" count={missingReceiverSig}  accent="bg-orange-500" onClick={() => navigate("/Documents")} />
            <AttentionItem icon={FileCheck}    label="Incomplete POD"             count={incompletePOD}       accent="bg-amber-500"  onClick={() => navigate("/Documents")} />
            <AttentionItem icon={Upload}       label="Documents Pending Review"   count={pendingReview}       accent="bg-blue-500"   onClick={() => navigate("/Documents")} />
          </>
        )}
      </div>
    </div>
  );
}