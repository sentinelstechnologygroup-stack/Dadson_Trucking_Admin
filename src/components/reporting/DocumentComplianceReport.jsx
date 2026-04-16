import ReportMetrics from "./ReportMetrics";
import ReportExportButton from "./ReportExportButton";
import { format } from "date-fns";

export default function DocumentComplianceReport({ loads, documents, dateRange }) {
  const totalLoads = loads.filter(l => !["draft", "cancelled"].includes(l.status)).length;

  const bolCompliant = loads.filter(l => l.has_bol).length;
  const podCompliant = loads.filter(l => l.has_pod).length;
  const signatureCompliant = loads.filter(l => l.has_driver_signature && l.has_receiver_signature).length;

  const bolRate = totalLoads > 0 ? Math.round((bolCompliant / totalLoads) * 100) : 0;
  const podRate = totalLoads > 0 ? Math.round((podCompliant / totalLoads) * 100) : 0;
  const signatureRate = totalLoads > 0 ? Math.round((signatureCompliant / totalLoads) * 100) : 0;

  const metrics = [
    { label: "BOL Compliance", value: `${bolRate}%` },
    { label: "POD Compliance", value: `${podRate}%` },
    { label: "Signature Compliance", value: `${signatureRate}%` },
    { label: "Total Documents", value: documents.length },
  ];

  const documentStatus = [
    { status: "approved", label: "Approved", count: documents.filter(d => d.status === "approved").length, color: "bg-green-100 text-green-700" },
    { status: "pending", label: "Pending", count: documents.filter(d => ["pending", "needs_review"].includes(d.status)).length, color: "bg-yellow-100 text-yellow-700" },
    { status: "rejected", label: "Rejected", count: documents.filter(d => d.status === "rejected").length, color: "bg-red-100 text-red-700" },
  ];

  const handleExport = (format) => {
    if (format === "csv") {
      const csv = "Compliance Metric,Rate\nBOL Compliance," + bolRate + "%\nPOD Compliance," + podRate + "%\nSignature Compliance," + signatureRate + "%";
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `document-compliance-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Document Compliance Report</h2>
          <p className="text-xs text-slate-500 mt-1">
            {format(dateRange.start, "MMM d, yyyy")} — {format(dateRange.end, "MMM d, yyyy")}
          </p>
        </div>
        <ReportExportButton reportName="document-compliance" onExport={handleExport} />
      </div>

      <ReportMetrics metrics={metrics} />

      {/* Compliance breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* BOL Compliance */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-slate-500 font-semibold mb-2 uppercase">BOL Compliance</p>
          <div className="mb-3">
            <p className="text-3xl font-bold text-slate-900">{bolRate}%</p>
            <p className="text-xs text-slate-500 mt-1">{bolCompliant} of {totalLoads} loads</p>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${bolRate}%` }} />
          </div>
        </div>

        {/* POD Compliance */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-slate-500 font-semibold mb-2 uppercase">POD Compliance</p>
          <div className="mb-3">
            <p className="text-3xl font-bold text-slate-900">{podRate}%</p>
            <p className="text-xs text-slate-500 mt-1">{podCompliant} of {totalLoads} loads</p>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${podRate}%` }} />
          </div>
        </div>

        {/* Signature Compliance */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-slate-500 font-semibold mb-2 uppercase">Signature Compliance</p>
          <div className="mb-3">
            <p className="text-3xl font-bold text-slate-900">{signatureRate}%</p>
            <p className="text-xs text-slate-500 mt-1">{signatureCompliant} of {totalLoads} loads</p>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${signatureRate}%` }} />
          </div>
        </div>
      </div>

      {/* Document status */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {documentStatus.map(item => (
          <div key={item.status} className="bg-white border border-slate-200 rounded-lg p-4">
            <p className="text-xs text-slate-500 font-semibold mb-2 uppercase">{item.label}</p>
            <p className={`text-3xl font-bold ${item.color.split(" ")[1]}`}>{item.count}</p>
          </div>
        ))}
      </div>

      {/* Non-compliant loads */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Non-Compliant Loads (Missing Documents)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Load #</th>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Status</th>
                <th className="text-left px-3 py-2 font-semibold text-slate-700">Missing</th>
              </tr>
            </thead>
            <tbody>
              {loads
                .filter(l => !l.has_bol || !l.has_pod || !l.has_driver_signature || !l.has_receiver_signature)
                .slice(0, 10)
                .map((load, idx) => {
                  const missing = [];
                  if (!load.has_bol) missing.push("BOL");
                  if (!load.has_pod) missing.push("POD");
                  if (!load.has_driver_signature) missing.push("Driver Sig");
                  if (!load.has_receiver_signature) missing.push("Receiver Sig");
                  return (
                    <tr key={load.id} className={idx % 2 === 0 ? "bg-slate-50" : ""}>
                      <td className="px-3 py-2 font-mono text-slate-700">#{load.load_number}</td>
                      <td className="px-3 py-2 text-slate-700 capitalize">{load.status}</td>
                      <td className="px-3 py-2 text-red-600 font-semibold">{missing.join(", ")}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}