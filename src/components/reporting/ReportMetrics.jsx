export default function ReportMetrics({ metrics }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {metrics.map((metric, idx) => (
        <div key={idx} className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-slate-500 font-semibold mb-1 uppercase tracking-wider">{metric.label}</p>
          <p className="text-2xl font-bold text-slate-900">{metric.value}</p>
          {metric.subtext && <p className="text-xs text-slate-500 mt-1">{metric.subtext}</p>}
        </div>
      ))}
    </div>
  );
}