import { Download, ChevronDown } from "lucide-react";
import { useState } from "react";

export default function ReportExportButton({ reportName, onExport }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 h-8 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md transition-colors"
      >
        <Download className="w-3.5 h-3.5" />
        Export
        <ChevronDown className="w-3 h-3" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1 bg-white border border-slate-200 rounded-md shadow-lg z-10">
          <button
            onClick={() => {
              onExport("csv");
              setIsOpen(false);
            }}
            className="block w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 first:rounded-t-md"
          >
            Export as CSV
          </button>
          <button
            onClick={() => {
              onExport("pdf");
              setIsOpen(false);
            }}
            className="block w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 last:rounded-b-md border-t border-slate-100"
          >
            Export as PDF
          </button>
        </div>
      )}
    </div>
  );
}