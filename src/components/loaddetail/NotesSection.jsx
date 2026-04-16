import { useState } from "react";
import { MessageSquare, Save, Plus } from "lucide-react";
import { format } from "date-fns";

export default function NotesSection({ load, onUpdateLoad }) {
  const [editField, setEditField] = useState(null);
  const [draft, setDraft]         = useState("");

  const NOTE_FIELDS = [
    { key: "notes",                 label: "Dispatch Notes",      placeholder: "Internal dispatch notes, instructions…" },
    { key: "special_instructions",  label: "Special Instructions",placeholder: "Hazmat, temp control, dock hours…" },
  ];

  const startEdit = (field) => {
    setEditField(field);
    setDraft(load[field] || "");
  };

  const save = async () => {
    await onUpdateLoad({ [editField]: draft });
    setEditField(null);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
        <MessageSquare className="w-4 h-4 text-slate-400" />
        <h2 className="text-sm font-semibold text-slate-900">Notes &amp; Instructions</h2>
      </div>

      <div className="p-5 space-y-4">
        {NOTE_FIELDS.map(({ key, label, placeholder }) => (
          <div key={key}>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
              {editField !== key && (
                <button
                  onClick={() => startEdit(key)}
                  className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  {load[key] ? "Edit" : "Add"}
                </button>
              )}
            </div>

            {editField === key ? (
              <div className="space-y-2">
                <textarea
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  placeholder={placeholder}
                  rows={3}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-blue-400 resize-none text-slate-800 placeholder:text-slate-400"
                />
                <div className="flex gap-2">
                  <button
                    onClick={save}
                    className="flex items-center gap-1.5 h-7 px-3 bg-blue-600 text-white rounded text-xs font-semibold hover:bg-blue-700 transition-colors"
                  >
                    <Save className="w-3 h-3" /> Save
                  </button>
                  <button
                    onClick={() => setEditField(null)}
                    className="h-7 px-3 text-xs text-slate-500 hover:text-slate-700 border border-slate-200 rounded transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : load[key] ? (
              <div
                onClick={() => startEdit(key)}
                className="bg-slate-50 border border-slate-200 rounded-lg p-3 cursor-pointer hover:border-blue-300 transition-colors"
              >
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{load[key]}</p>
              </div>
            ) : (
              <div
                onClick={() => startEdit(key)}
                className="border border-dashed border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-400 italic cursor-pointer hover:border-blue-300 hover:text-slate-500 transition-colors"
              >
                Click to add {label.toLowerCase()}…
              </div>
            )}
          </div>
        ))}

        {/* Meta info */}
        <div className="pt-1 border-t border-slate-100 grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-slate-400 mb-0.5">Created</p>
            <p className="text-xs font-medium text-slate-600">{format(new Date(load.created_date), "MMM d, yyyy h:mm a")}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-0.5">Last Modified</p>
            <p className="text-xs font-medium text-slate-600">{format(new Date(load.updated_date), "MMM d, yyyy h:mm a")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}