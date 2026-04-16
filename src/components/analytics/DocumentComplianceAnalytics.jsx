import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { calculateDocumentMetrics } from "@/components/documents/documentValidationUtils";

export default function DocumentComplianceAnalytics({ loads = [], documents = [] }) {
  const metrics = calculateDocumentMetrics(loads, documents);

  // Data for compliance rate pie chart
  const complianceData = [
    { name: "Ready", value: Math.round((metrics.document_compliance_rate / 100) * loads.length), color: "#10b981" },
    { name: "Not Ready", value: loads.length - Math.round((metrics.document_compliance_rate / 100) * loads.length), color: "#ef4444" },
  ];

  // Data for document status bar chart
  const statusData = [
    { name: "Approved", value: metrics.approved_count, color: "#10b981" },
    { name: "Pending", value: metrics.total_documents - metrics.approved_count - metrics.rejected_count, color: "#f59e0b" },
    { name: "Rejected", value: metrics.rejected_count, color: "#ef4444" },
    { name: "Flagged Issues", value: metrics.flagged_count, color: "#f97316" },
  ];

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricCard
          label="Compliance Rate"
          value={`${metrics.document_compliance_rate}%`}
          color="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <MetricCard
          label="Documents"
          value={metrics.total_documents}
          color="text-blue-600"
          bgColor="bg-blue-50"
        />
        <MetricCard
          label="Rejection Rate"
          value={`${metrics.rejection_rate}%`}
          color="text-red-600"
          bgColor="bg-red-50"
        />
        <MetricCard
          label="Flagged"
          value={metrics.flagged_count}
          color="text-amber-600"
          bgColor="bg-amber-50"
        />
      </div>

      {/* Compliance Rate Chart */}
      <div className="bg-slate-50 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">Settlement Readiness</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={complianceData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" label>
              {complianceData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `${value} loads`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Document Status Chart */}
      <div className="bg-slate-50 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">Document Status Distribution</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={statusData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
              {statusData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Insights */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-900 space-y-2">
        <p className="font-semibold">Document Intelligence Insights:</p>
        <ul className="text-xs space-y-1 ml-4 list-disc">
          <li>{metrics.document_compliance_rate}% of loads have all required documents approved</li>
          {metrics.rejection_rate > 0 && <li>{metrics.rejection_rate}% of documents have been rejected - review process needed</li>}
          {metrics.flagged_count > 0 && <li>{metrics.flagged_count} documents have validation issues</li>}
          <li>Average documents per load: {(metrics.total_documents / Math.max(loads.length, 1)).toFixed(1)}</li>
        </ul>
      </div>
    </div>
  );
}

function MetricCard({ label, value, color, bgColor }) {
  return (
    <div className={`${bgColor} rounded-lg p-3 text-center`}>
      <p className="text-xs text-slate-600 font-medium">{label}</p>
      <p className={`text-xl font-bold ${color} mt-1`}>{value}</p>
    </div>
  );
}