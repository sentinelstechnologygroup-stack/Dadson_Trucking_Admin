import { format } from "date-fns";
import { FileText, Eye, Check, X, AlertTriangle, RotateCcw, FileImage, FilePen, Package } from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";

const TYPE_CONFIG = {
  bol:       { label: "BOL",       icon: FileText,  color: "text-blue-600",   bg: "bg-blue-50" },
  pod:       { label: "POD",       icon: Package,   color: "text-emerald-600",bg: "bg-emerald-50" },
  signature: { label: "Signature", icon: FilePen,   color: "text-violet-600", bg: "bg-violet-50" },
  photo:     { label: "Photo",     icon: FileImage, color: "text-amber-600",  bg: "bg-amber-50" },
  other:     { label: "Other",     icon: FileText,  color: "text-slate-500",  bg: "bg-slate-100" },
};

export default function DocQueueTable({ docs, selectedDocId, onSelect, onApprove, onReject }) {
  return (
    <div className="overflow-auto h-full">
      <table className="w-full min-w-[900px] text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 border-b border-slate-200">
            {["Document / File", "Type", "Load #", "Driver", "Submitted", "Doc Status", "Load Status", "Actions"].map(h => (
              <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {docs.map(doc => {
            const typeConf = TYPE_CONFIG[doc.type] || TYPE_CONFIG.other;
            const TypeIcon = typeConf.icon;
            const isPending = ["pending","needs_review"].includes(doc.status || "pending");
            const isSelected = selectedDocId === doc.id;

            return (
              <tr
                key={doc.id}
                onClick={() => onSelect(doc)}
                className={`border-b border-slate-100 cursor-pointer transition-colors ${
                  isSelected
                    ? "bg-blue-50 border-l-2 border-l-blue-500"
                    : isPending
                      ? "bg-amber-50/20 hover:bg-amber-50/40"
                      : "bg-white hover:bg-slate-50/80"
                }`}
              >
                {/* File name */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded flex items-center justify-center flex-shrink-0 ${typeConf.bg}`}>
                      <TypeIcon className={`w-3.5 h-3.5 ${typeConf.color}`} />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800 truncate max-w-[160px]">{doc.file_name || "Document"}</p>
                      {doc.reviewer_notes && (
                        <p className="text-xs text-slate-400 truncate max-w-[140px]">{doc.reviewer_notes}</p>
                      )}
                    </div>
                  </div>
                </td>

                {/* Type */}
                <td className="px-4 py-3">
                  <span className={`text-xs font-bold uppercase tracking-wide ${typeConf.color}`}>{typeConf.label}</span>
                </td>

                {/* Load # */}
                <td className="px-4 py-3">
                  <span className="font-mono font-semibold text-slate-800">#{doc.load_number || doc.load_id?.slice(0, 8)}</span>
                </td>

                {/* Driver */}
                <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{doc.driver_name || "—"}</td>

                {/* Submitted */}
                <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                  {format(new Date(doc.created_date), "MMM d, h:mm a")}
                </td>

                {/* Doc status */}
                <td className="px-4 py-3">
                  <StatusBadge status={doc.status || "pending"} />
                </td>

                {/* Load status — placeholder, would need load lookup */}
                <td className="px-4 py-3">
                  {doc.status === "needs_review"
                    ? <span className="flex items-center gap-1 text-xs text-orange-600"><AlertTriangle className="w-3 h-3" /> Needs Review</span>
                    : <span className="text-xs text-slate-400">—</span>}
                </td>

                {/* Actions */}
                <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                  <div className="flex items-center gap-1">
                    {doc.file_url && (
                      <a href={doc.file_url} target="_blank" rel="noreferrer"
                        className="p-1.5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors" title="Open file">
                        <Eye className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {isPending && (
                      <>
                        <button onClick={() => onApprove(doc)}
                          className="p-1.5 rounded hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 transition-colors" title="Approve">
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => onReject(doc)}
                          className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors" title="Reject">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    {doc.status === "rejected" && (
                      <button onClick={() => onApprove(doc)}
                        className="p-1.5 rounded hover:bg-amber-50 text-slate-400 hover:text-amber-600 transition-colors" title="Re-review">
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}