import { useState, useRef, useEffect } from "react";
import { MoreHorizontal, Eye, UserCog, FileText, AlertTriangle, Flag, Archive, X } from "lucide-react";

const ACTIONS = [
  { id: "open",     icon: Eye,           label: "Open Load",          className: "text-blue-600" },
  { id: "reassign", icon: UserCog,       label: "Reassign Driver",     className: "" },
  { id: "docs",     icon: FileText,      label: "View Documents",      className: "" },
  { id: "issues",   icon: AlertTriangle, label: "Issue History",       className: "" },
  { id: "review",   icon: Flag,          label: "Mark for Review",     className: "text-amber-600" },
  { id: "close",    icon: Archive,       label: "Archive / Close",     className: "text-slate-400" },
];

export default function LoadRowActions({ load, onAction }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative flex items-center gap-1">
      {/* Quick open */}
      <button
        onClick={() => onAction("open", load)}
        className="text-xs text-blue-600 hover:text-blue-800 font-medium whitespace-nowrap px-2 py-1 rounded hover:bg-blue-50 transition-colors"
      >
        Open →
      </button>
      {/* More menu */}
      <button
        onClick={e => { e.stopPropagation(); setOpen(v => !v); }}
        className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>

      {open && (
        <div className="absolute right-0 top-7 z-50 w-48 bg-white border border-slate-200 rounded-lg shadow-lg py-1">
          {ACTIONS.map(action => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => { onAction(action.id, load); setOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-slate-50 transition-colors ${action.className || "text-slate-700"}`}
              >
                <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                {action.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}