import { X, Flag, Archive, UserCog, CheckSquare } from "lucide-react";

export default function BulkActionsBar({ selectedIds, onClear, onBulkAction }) {
  if (selectedIds.length === 0) return null;

  return (
    <div className="sticky bottom-0 z-30 bg-blue-700 text-white px-6 py-3 flex items-center gap-4 shadow-lg">
      <div className="flex items-center gap-2">
        <CheckSquare className="w-4 h-4" />
        <span className="text-sm font-semibold">{selectedIds.length} load{selectedIds.length !== 1 ? "s" : ""} selected</span>
      </div>

      <div className="flex items-center gap-2 ml-4">
        <button
          onClick={() => onBulkAction("review")}
          className="flex items-center gap-1.5 h-7 px-3 bg-white/10 hover:bg-white/20 rounded text-xs font-medium transition-colors"
        >
          <Flag className="w-3.5 h-3.5" />
          Mark for Review
        </button>
        <button
          onClick={() => onBulkAction("reassign")}
          className="flex items-center gap-1.5 h-7 px-3 bg-white/10 hover:bg-white/20 rounded text-xs font-medium transition-colors"
        >
          <UserCog className="w-3.5 h-3.5" />
          Reassign Driver
        </button>
        <button
          onClick={() => onBulkAction("close")}
          className="flex items-center gap-1.5 h-7 px-3 bg-white/10 hover:bg-white/20 rounded text-xs font-medium transition-colors"
        >
          <Archive className="w-3.5 h-3.5" />
          Archive
        </button>
      </div>

      <button onClick={onClear} className="ml-auto p-1 hover:bg-white/20 rounded transition-colors">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}