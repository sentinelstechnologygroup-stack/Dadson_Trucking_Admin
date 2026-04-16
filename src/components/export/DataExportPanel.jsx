import { useState } from "react";
import { Download, FileJson, FileText, AlertCircle } from "lucide-react";
import { 
  downloadCSV, 
  downloadJSON,
  formatLoadsForExport,
  formatDriversForExport,
  formatCustomersForExport,
  formatSettlementsForExport,
  formatMaintenanceForExport,
  formatComplianceForExport,
  formatEventsForExport,
} from "./dataExportUtils";

const EXPORT_OPTIONS = [
  { key: 'loads', label: 'Loads', icon: FileText, description: 'All load records' },
  { key: 'drivers', label: 'Drivers', icon: FileText, description: 'Driver directory' },
  { key: 'customers', label: 'Customers', icon: FileText, description: 'Customer accounts' },
  { key: 'settlements', label: 'Settlements', icon: FileText, description: 'Settlement records' },
  { key: 'maintenance', label: 'Maintenance', icon: FileText, description: 'Maintenance history' },
  { key: 'compliance', label: 'Compliance', icon: FileText, description: 'Driver compliance' },
  { key: 'events', label: 'Operational Events', icon: FileText, description: 'Activity log' },
];

export default function DataExportPanel({ 
  loads = [],
  drivers = [],
  customers = [],
  settlements = [],
  maintenance = [],
  compliance = [],
  events = [],
}) {
  const [exporting, setExporting] = useState(null);
  const [selectedFormat, setSelectedFormat] = useState('csv');

  const dataMap = {
    loads: { data: loads, formatter: formatLoadsForExport, label: 'Loads' },
    drivers: { data: drivers, formatter: formatDriversForExport, label: 'Drivers' },
    customers: { data: customers, formatter: formatCustomersForExport, label: 'Customers' },
    settlements: { data: settlements, formatter: formatSettlementsForExport, label: 'Settlements' },
    maintenance: { data: maintenance, formatter: formatMaintenanceForExport, label: 'Maintenance' },
    compliance: { data: compliance, formatter: formatComplianceForExport, label: 'Compliance' },
    events: { data: events, formatter: formatEventsForExport, label: 'Events' },
  };

  const handleExport = async (key) => {
    setExporting(key);
    try {
      const { data, formatter, label } = dataMap[key];
      if (!data || data.length === 0) {
        alert(`No ${label.toLowerCase()} data to export`);
        setExporting(null);
        return;
      }

      const formatted = formatter(data);
      const timestamp = new Date().toISOString().slice(0, 10);
      const filename = `${key}_${timestamp}`;

      if (selectedFormat === 'csv') {
        downloadCSV(formatted, `${filename}.csv`);
      } else {
        downloadJSON(formatted, `${filename}.json`);
      }

      // Simulate a brief success state
      await new Promise(r => setTimeout(r, 500));
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Format selector */}
      <div className="flex items-center gap-4">
        <span className="text-sm font-semibold text-slate-700">Export Format:</span>
        <div className="flex gap-2">
          {['csv', 'json'].map(fmt => (
            <button
              key={fmt}
              onClick={() => setSelectedFormat(fmt)}
              className={`h-8 px-3 rounded-md text-xs font-medium transition-colors ${
                selectedFormat === fmt
                  ? fmt === 'csv'
                    ? 'bg-blue-600 text-white'
                    : 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {fmt === 'csv' ? 'CSV' : 'JSON'}
            </button>
          ))}
        </div>
      </div>

      {/* Info banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-3">
        <AlertCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700">
          Exports are scoped to your company and contain operational data for external system integration.
        </p>
      </div>

      {/* Export buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {EXPORT_OPTIONS.map(option => {
          const count = dataMap[option.key].data.length;
          const isLoading = exporting === option.key;
          
          return (
            <button
              key={option.key}
              onClick={() => handleExport(option.key)}
              disabled={isLoading || count === 0}
              className="text-left p-3 border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900">{option.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{option.description}</p>
                  <p className="text-xs text-slate-600 mt-1 font-mono">{count} records</p>
                </div>
                <Download className={`w-4 h-4 text-slate-400 flex-shrink-0 ${isLoading ? 'animate-bounce' : ''}`} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Help text */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-600 space-y-2">
        <p className="font-semibold text-slate-700">Export Guide:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Select your preferred format (CSV for spreadsheets, JSON for APIs)</li>
          <li>Click export button for the data you need</li>
          <li>Files download with today's date in the filename</li>
          <li>All exports include only your company's data</li>
        </ul>
      </div>
    </div>
  );
}