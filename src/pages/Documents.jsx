// src/pages/Documents.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, FileText, RefreshCw, Search, X } from "lucide-react";
import DocKpiRow from "@/components/documents/DocKpiRow";
import DocQueueTable from "@/components/documents/DocQueueTable";
import DocPreviewPanel from "@/components/documents/DocPreviewPanel";
import PodCompletenessPanel from "@/components/documents/PodCompletenessPanel";
import { getDocumentsViewModel } from "@/repositories/fleetops/documentsRepository";

const VIEW_TABS = [
  { id: "queue", label: "Review Queue" },
  { id: "pod", label: "POD Completeness" },
  { id: "all", label: "All Documents" },
];

export default function Documents() {
  const [docs, setDocs] = useState([]);
  const [loads, setLoads] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("queue");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [driverFilter, setDriverFilter] = useState("");
  const [selectedDoc, setSelectedDoc] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getDocumentsViewModel();
      setDocs(data.docs);
      setLoads(data.loads);
      setDrivers(data.drivers);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const queueDocs = useMemo(
    () => docs.filter((doc) => ["pending", "needs_review"].includes(doc.status || "pending")),
    [docs],
  );

  const filtered = useMemo(() => {
    let result = activeView === "queue" ? queueDocs : docs;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter((doc) =>
        doc.loadNumber?.toLowerCase().includes(q)
        || doc.driverName?.toLowerCase().includes(q)
        || doc.fileName?.toLowerCase().includes(q)
      );
    }
    if (statusFilter) result = result.filter((doc) => (doc.status || "pending") === statusFilter);
    if (typeFilter) result = result.filter((doc) => doc.type === typeFilter);
    if (driverFilter) result = result.filter((doc) => doc.driverId === driverFilter || doc.driverName === driverFilter);

    return result.map((doc) => ({
      ...doc,
      load_id: doc.loadId,
      load_number: doc.loadNumber,
      driver_id: doc.driverId,
      driver_name: doc.driverName,
      file_name: doc.fileName,
      file_url: doc.fileUrl,
      reviewer_notes: doc.reviewerNotes,
    }));
  }, [docs, queueDocs, activeView, search, statusFilter, typeFilter, driverFilter]);

  const loadMap = useMemo(() => Object.fromEntries(loads.map((load) => [load.id, load])), [loads]);

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4">
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-900">Documents & POD Review</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {queueDocs.length} awaiting review · {docs.filter((doc) => doc.status === "approved").length} approved
          </p>
        </div>
        <button
          onClick={fetchAll}
          disabled={loading}
          className="flex items-center gap-2 h-8 px-3 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {!loading ? (
        <div className="px-6 pt-4">
          <DocKpiRow docs={filtered} loads={loads.map((load) => ({
            ...load,
            load_number: load.loadNumber,
            has_bol: load.hasBol,
            has_pod: load.hasPod,
            has_driver_signature: load.hasDriverSignature,
            has_receiver_signature: load.hasReceiverSignature,
          }))} onFilter={(value) => { setStatusFilter(value); setActiveView("all"); }} />
        </div>
      ) : null}

      <div className="bg-white border-b border-slate-200 mt-4">
        <div className="px-6 flex items-center gap-0 border-b border-slate-100 overflow-x-auto">
          {VIEW_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveView(tab.id); setStatusFilter(""); }}
              className={`flex-shrink-0 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeView === tab.id
                  ? "border-blue-600 text-blue-700"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
              }`}
            >
              {tab.label}
              {tab.id === "queue" && queueDocs.length > 0 ? (
                <span className="ml-1.5 text-xs font-bold bg-orange-500 text-white rounded-full px-1.5 py-0.5">{queueDocs.length}</span>
              ) : null}
            </button>
          ))}
        </div>

        <div className="px-6 py-2.5 flex items-center gap-3 flex-wrap">
          <div className="relative min-w-[220px] max-w-xs flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Load #, driver, file name…"
              className="w-full h-8 pl-9 pr-8 bg-slate-50 border border-slate-200 rounded-md text-sm placeholder:text-slate-400 outline-none focus:border-blue-400"
            />
            {search ? (
              <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2">
                <X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600" />
              </button>
            ) : null}
          </div>

          <SelectFilter value={statusFilter} onChange={setStatusFilter}>
            <option value="">All Status</option>
            <option value="pending">Awaiting Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="needs_review">Needs Review</option>
          </SelectFilter>

          <SelectFilter value={typeFilter} onChange={setTypeFilter}>
            <option value="">All Types</option>
            <option value="bol">BOL</option>
            <option value="pod">POD</option>
            <option value="signature">Signature</option>
            <option value="photo">Photo</option>
            <option value="other">Other</option>
          </SelectFilter>

          <SelectFilter value={driverFilter} onChange={setDriverFilter}>
            <option value="">Any Driver</option>
            {drivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.name}</option>)}
          </SelectFilter>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        <div className={`flex-1 overflow-auto transition-all ${selectedDoc ? "hidden lg:block lg:flex-1" : ""}`}>
          {loading ? (
            <div className="p-4 space-y-2">
              {[...Array(8)].map((_, index) => (
                <div key={index} className="h-12 bg-white border border-slate-100 rounded animate-pulse" />
              ))}
            </div>
          ) : activeView === "pod" ? (
            <div className="p-5">
              <PodCompletenessPanel loads={loads.map((load) => ({
                ...load,
                load_number: load.loadNumber,
                driver_name: load.driverName,
                customer_name: load.customerName,
                pickup_date: load.pickupDate,
                delivery_date: load.deliveryDate,
                has_bol: load.hasBol,
                has_pod: load.hasPod,
                has_driver_signature: load.hasDriverSignature,
                has_receiver_signature: load.hasReceiverSignature,
              }))} />
            </div>
          ) : (
            <DocQueueTable
              docs={filtered}
              selectedDocId={selectedDoc?.id}
              onSelect={setSelectedDoc}
            />
          )}
        </div>

        {selectedDoc ? (
          <div className="w-full lg:w-[440px] xl:w-[480px] flex-shrink-0 border-l border-slate-200 bg-white overflow-hidden flex flex-col">
            <DocPreviewPanel
              doc={selectedDoc}
              load={loadMap[selectedDoc.loadId]}
              onClose={() => setSelectedDoc(null)}
              onUpdated={(updatedDoc) => {
                setDocs((prev) => prev.map((doc) => doc.id === updatedDoc.id ? updatedDoc : doc));
                setSelectedDoc(updatedDoc);
              }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SelectFilter({ value, onChange, children }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 pl-3 pr-7 bg-white border border-slate-200 rounded-md text-sm text-slate-700 outline-none focus:border-blue-400 appearance-none cursor-pointer"
      >
        {children}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
    </div>
  );
}
