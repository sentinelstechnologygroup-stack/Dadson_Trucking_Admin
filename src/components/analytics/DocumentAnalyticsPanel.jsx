import { useMemo } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import AnalyticsKpiCard from "./AnalyticsKpiCard";
import { FileText, CheckCircle2, AlertTriangle } from "lucide-react";

const COLORS = ["#10b981", "#f59e0b", "#ef4444"];

export default function DocumentAnalyticsPanel({ documents = [], loads = [] }) {
  const analytics = useMemo(() => {
    // Overall metrics
    const bolDocs = documents.filter(d => d.type === "bol");
    const podDocs = documents.filter(d => d.type === "pod");
    const signatureDocs = documents.filter(d => d.type === "signature");

    // Upload rates (by load)
    const loadsWithBol = loads.filter(l => l.has_bol).length;
    const loadsWithPod = loads.filter(l => l.has_pod).length;
    const loadsWithSignatures = loads.filter(l => l.has_driver_signature && l.has_receiver_signature).length;

    const bolRate = loads.length > 0 ? Math.round((loadsWithBol / loads.length) * 100) : 0;
    const podRate = loads.length > 0 ? Math.round((loadsWithPod / loads.length) * 100) : 0;
    const signatureRate = loads.length > 0 ? Math.round((loadsWithSignatures / loads.length) * 100) : 0;

    // Document status breakdown
    const approvedDocs = documents.filter(d => d.status === "approved").length;
    const rejectedDocs = documents.filter(d => d.status === "rejected").length;
    const pendingDocs = documents.filter(d => d.status === "pending" || d.status === "needs_review").length;

    const rejectionRate = documents.length > 0 ? Math.round((rejectedDocs / documents.length) * 100) : 0;
    const approvalRate = documents.length > 0 ? Math.round((approvedDocs / documents.length) * 100) : 0;

    // Status distribution pie data
    const statusData = [
      { name: "Approved", value: approvedDocs, color: "#10b981" },
      { name: "Pending", value: pendingDocs, color: "#f59e0b" },
      { name: "Rejected", value: rejectedDocs, color: "#ef4444" },
    ].filter(d => d.value > 0);

    // Document type breakdown
    const typeData = [
      { type: "BOL", count: bolDocs.length, rate: bolRate },
      { type: "POD", count: podDocs.length, rate: podRate },
      { type: "Signature", count: signatureDocs.length, rate: signatureRate },
    ];

    return {
      bolRate,
      podRate,
      signatureRate,
      approvalRate,
      rejectionRate,
      statusData,
      typeData,
      totalDocs: documents.length,
      approvedDocs,
    };
  }, [documents, loads]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <AnalyticsKpiCard
          label="BOL Upload Rate"
          value={analytics.bolRate}
          unit="%"
          icon={FileText}
          color="blue"
        />
        <AnalyticsKpiCard
          label="POD Upload Rate"
          value={analytics.podRate}
          unit="%"
          icon={FileText}
          color="emerald"
        />
        <AnalyticsKpiCard
          label="Signature Rate"
          value={analytics.signatureRate}
          unit="%"
          icon={CheckCircle2}
          color="violet"
        />
        <AnalyticsKpiCard
          label="Rejection Rate"
          value={analytics.rejectionRate}
          unit="%"
          icon={AlertTriangle}
          color="amber"
        />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Status Distribution */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Document Status Distribution</h3>
          {analytics.statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={analytics.statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics.statusData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-slate-400">No document data</div>
          )}
        </div>

        {/* Document Type Rates */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Upload Rates by Type</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={analytics.typeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="type" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0" }} />
              <Legend />
              <Bar dataKey="rate" fill="#3b82f6" name="Upload Rate %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}