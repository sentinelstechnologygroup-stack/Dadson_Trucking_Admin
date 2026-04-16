export default function ReportSelector({ reports, selected, onSelect }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Select Report Type</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {reports.map(report => (
          <button
            key={report.id}
            onClick={() => onSelect(report.id)}
            className={`p-3 rounded-lg border-2 text-left transition-all ${
              selected === report.id
                ? "border-blue-500 bg-blue-50"
                : "border-slate-200 hover:border-blue-300"
            }`}
          >
            <div className="text-lg mb-1">{report.icon}</div>
            <p className="text-sm font-semibold text-slate-900">{report.label}</p>
          </button>
        ))}
      </div>
    </div>
  );
}