// src/components/loads/LoadsTable.jsx
import { format, isAfter, parseISO } from "date-fns";
import { useNavigate } from "react-router-dom";
import { ArrowDown, ArrowUp } from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import LoadDocBadge from "./LoadDocBadge";
import LoadRowActions from "./LoadRowActions";

const SETTLEMENT_BADGE = {
  pending: { label: "Pending", cls: "bg-amber-100 text-amber-700" },
  approved: { label: "Approved", cls: "bg-blue-100 text-blue-700" },
  paid: { label: "Paid", cls: "bg-emerald-100 text-emerald-700" },
};

const COLUMNS = [
  { key: "loadNumber", label: "Load #", sortable: true, width: "w-28" },
  { key: "customerName", label: "Customer", sortable: true, width: "w-36" },
  { key: "origin", label: "Pickup", sortable: false, width: "w-36" },
  { key: "destination", label: "Delivery", sortable: false, width: "w-36" },
  { key: "driverName", label: "Driver", sortable: true, width: "w-32" },
  { key: "status", label: "Status", sortable: true, width: "w-32" },
  { key: "pickupDate", label: "Pickup Date", sortable: true, width: "w-28" },
  { key: "deliveryDate", label: "Delivery", sortable: true, width: "w-28" },
  { key: "docs", label: "Documents", sortable: false, width: "w-32" },
  { key: "settlement", label: "Settlement", sortable: false, width: "w-28" },
  { key: "updatedAt", label: "Last Activity", sortable: true, width: "w-28" },
  { key: "actions", label: "", sortable: false, width: "w-28" },
];

function SortIcon({ field, sort }) {
  if (sort.field !== field) return <span className="w-3 h-3 inline-block" />;
  return sort.dir === "asc"
    ? <ArrowUp className="w-3 h-3 inline ml-1 text-blue-500" />
    : <ArrowDown className="w-3 h-3 inline ml-1 text-blue-500" />;
}

function isOverdue(load) {
  if (!load.deliveryDate) return false;
  if (["closed", "cancelled", "delivered", "pod_complete"].includes(load.status)) return false;
  return isAfter(new Date(), parseISO(load.deliveryDate));
}

export default function LoadsTable({
  loads,
  selected,
  onToggleSelect,
  onToggleAll,
  sort,
  onSort,
  onAction,
  settlements = [],
}) {
  const navigate = useNavigate();
  const allSelected = loads.length > 0 && loads.every((load) => selected.includes(load.id));

  const settlementMap = {};
  for (const settlement of settlements) {
    for (const lineItem of settlement.lineItems || []) {
      const mappedLoadNumber = String(lineItem.loadNumber ?? lineItem.load_number ?? "");
      if (mappedLoadNumber) settlementMap[mappedLoadNumber] = settlement.status;
    }
  }

  return (
    <div className="overflow-auto flex-1">
      <table className="w-full min-w-[1300px] text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 border-b border-slate-200">
            <th className="px-4 py-2.5 w-10">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleAll}
                className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 cursor-pointer"
              />
            </th>
            {COLUMNS.map((column) => (
              <th
                key={column.key}
                className={`px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap ${column.width} ${
                  column.sortable ? "cursor-pointer select-none hover:text-slate-700" : ""
                }`}
                onClick={() => column.sortable && onSort(column.key)}
              >
                {column.label}
                {column.sortable ? <SortIcon field={column.key} sort={sort} /> : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loads.map((load) => {
            const overdue = isOverdue(load);
            const selectedRow = selected.includes(load.id);
            const settlementStatus = settlementMap[String(load.loadNumber)];

            return (
              <tr
                key={load.id}
                onClick={() => navigate(`/Loads/${load.id}`)}
                className={`border-b border-slate-100 transition-colors cursor-pointer ${
                  selectedRow
                    ? "bg-blue-50/60"
                    : overdue
                      ? "bg-red-50/30 hover:bg-red-50/50"
                      : "bg-white hover:bg-slate-50/80"
                }`}
              >
                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={selectedRow}
                    onChange={() => onToggleSelect(load.id)}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 cursor-pointer"
                  />
                </td>

                <td className="px-3 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-semibold text-slate-900">#{load.loadNumber}</span>
                    {overdue ? <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" title="Overdue" /> : null}
                    {load.issueCount > 0 ? (
                      <span className="text-[10px] font-bold bg-red-100 text-red-600 px-1 rounded">{load.issueCount}</span>
                    ) : null}
                  </div>
                </td>

                <td className="px-3 py-3">
                  <div>
                    <p className="text-slate-800 font-medium truncate max-w-[140px]">
                      {load.customerName || <span className="text-slate-400 italic">No customer</span>}
                    </p>
                    {load.customerRef ? <p className="text-xs text-slate-400 font-mono">{load.customerRef}</p> : null}
                  </div>
                </td>

                <td className="px-3 py-3">
                  {load.originCity ? (
                    <div>
                      <p className="text-slate-700 font-medium truncate max-w-[130px]">{load.originCity}</p>
                      <p className="text-xs text-slate-400">{load.originState}</p>
                    </div>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>

                <td className="px-3 py-3">
                  {load.destinationCity ? (
                    <div>
                      <p className="text-slate-700 font-medium truncate max-w-[130px]">{load.destinationCity}</p>
                      <p className="text-xs text-slate-400">{load.destinationState}</p>
                    </div>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>

                <td className="px-3 py-3">
                  {load.driverName ? (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                        <span className="text-[10px] font-bold text-slate-600">{load.driverName.charAt(0)}</span>
                      </div>
                      <span className="text-slate-700 truncate max-w-[100px]">{load.driverName}</span>
                    </div>
                  ) : (
                    <span className="text-xs italic text-slate-400">Unassigned</span>
                  )}
                </td>

                <td className="px-3 py-3">
                  <StatusBadge status={load.status} />
                </td>

                <td className="px-3 py-3 text-slate-600 whitespace-nowrap">
                  {load.pickupDate ? format(new Date(load.pickupDate), "MMM d, yy") : "—"}
                </td>

                <td className="px-3 py-3 whitespace-nowrap">
                  <span className={overdue ? "text-red-600 font-semibold" : "text-slate-600"}>
                    {load.deliveryDate ? format(new Date(load.deliveryDate), "MMM d, yy") : "—"}
                  </span>
                </td>

                <td className="px-3 py-3">
                  <LoadDocBadge load={load} />
                </td>

                <td className="px-3 py-3">
                  {settlementStatus ? (
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${SETTLEMENT_BADGE[settlementStatus]?.cls || "bg-slate-100 text-slate-500"}`}>
                      {SETTLEMENT_BADGE[settlementStatus]?.label || settlementStatus}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>

                <td className="px-3 py-3 text-xs text-slate-400 whitespace-nowrap">
                  {load.updatedAt ? format(new Date(load.updatedAt), "MMM d, h:mm a") : "—"}
                </td>

                <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                  <LoadRowActions load={load} onAction={onAction} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
