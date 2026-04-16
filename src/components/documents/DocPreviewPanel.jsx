// src/components/documents/DocPreviewPanel.jsx
import { useMemo, useState } from "react";
import { ExternalLink, FileText, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { updateDocument } from "@/repositories/fleetops/documentsRepository";

export default function DocPreviewPanel({ doc, load, onClose, onUpdated }) {
  const [notes, setNotes] = useState(doc.reviewerNotes || "");
  const [saving, setSaving] = useState(false);

  const canPreview = Boolean(doc.fileUrl);
  const typeLabel = useMemo(() => (doc.type || "other").toUpperCase(), [doc.type]);

  async function handleStatus(status) {
    setSaving(true);
    try {
      await updateDocument(doc.id, { status, reviewerNotes: notes });
      onUpdated({ ...doc, status, reviewerNotes: notes });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-start justify-between gap-2 px-4 py-3 border-b border-slate-200 flex-shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold px-2 py-0.5 rounded-full border bg-blue-50 text-blue-700 border-blue-200">
              {typeLabel}
            </span>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full border bg-slate-50 text-slate-600 border-slate-200">
              {(doc.status || "pending").replaceAll("_", " ")}
            </span>
          </div>
          <p className="text-sm font-bold text-slate-900 mt-1">{doc.fileName || "Document"}</p>
          {load?.loadNumber ? <p className="text-xs text-slate-400 mt-0.5">Load #{load.loadNumber}</p> : null}
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0">
          <X className="w-4 h-4 text-slate-500" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <MetaRow label="Type" value={doc.type || "other"} />
            <MetaRow label="Status" value={doc.status || "pending"} />
            <MetaRow label="Driver" value={doc.driverName || "—"} />
            <MetaRow label="Load" value={doc.loadNumber ? `#${doc.loadNumber}` : "—"} />
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-lg min-h-[260px] flex items-center justify-center">
          {canPreview ? (
            <iframe title={doc.fileName || "Document preview"} src={doc.fileUrl} className="w-full h-[420px] rounded-lg" />
          ) : (
            <div className="text-center text-slate-400 p-6">
              <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-medium">No preview available</p>
            </div>
          )}
        </div>

        {canPreview ? (
          <a
            href={doc.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-blue-700 hover:text-blue-800"
          >
            <ExternalLink className="w-4 h-4" />
            Open original file
          </a>
        ) : null}

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Reviewer Notes</label>
          <textarea
            rows={5}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm text-slate-800 outline-none focus:border-blue-400 resize-none"
            placeholder="Add approval or rejection notes..."
          />
        </div>
      </div>

      <div className="px-4 py-3 border-t border-slate-100 flex gap-2">
        <button
          disabled={saving}
          onClick={() => handleStatus("approved")}
          className="flex-1 flex items-center justify-center gap-1.5 h-9 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-md transition-colors disabled:opacity-50"
        >
          <ThumbsUp className="w-4 h-4" />
          Approve
        </button>
        <button
          disabled={saving}
          onClick={() => handleStatus("rejected")}
          className="flex-1 flex items-center justify-center gap-1.5 h-9 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-md transition-colors disabled:opacity-50"
        >
          <ThumbsDown className="w-4 h-4" />
          Reject
        </button>
      </div>
    </div>
  );
}

function MetaRow({ label, value }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-slate-400 font-medium text-xs w-16 flex-shrink-0">{label}</span>
      <span className="text-slate-700 font-medium text-xs flex-1">{value}</span>
    </div>
  );
}
