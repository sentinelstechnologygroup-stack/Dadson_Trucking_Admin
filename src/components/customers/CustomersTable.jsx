// src/components/customers/CustomersTable.jsx
import React from "react";
import { Mail, MapPin, Phone } from "lucide-react";

function StatusBadge({ status }) {
  const value = String(status || "active").toLowerCase();

  const styles =
    value === "inactive"
      ? "bg-slate-100 text-slate-600"
      : value === "pending"
        ? "bg-amber-50 text-amber-700"
        : "bg-blue-50 text-blue-700";

  return (
    <span className={`inline-flex items-center rounded-full px-2 py-1 text-[11px] font-medium ${styles}`}>
      {value}
    </span>
  );
}

export default function CustomersTable({ customers, onOpen }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[1000px] w-full">
          <thead className="bg-slate-50">
            <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3 font-medium">Company</th>
              <th className="px-4 py-3 font-medium">Contact</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Location</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Active</th>
              <th className="px-4 py-3 font-medium">Completed</th>
            </tr>
          </thead>

          <tbody>
            {customers.map((customer) => (
              <tr
                key={customer.id}
                onClick={() => onOpen(customer)}
                className="cursor-pointer border-t border-slate-100 text-sm transition hover:bg-slate-50"
              >
                <td className="px-4 py-4">
                  <div className="font-medium text-slate-900">
                    {customer.companyName || "Unnamed customer"}
                  </div>
                </td>

                <td className="px-4 py-4 text-slate-600">
                  {customer.contactName || "—"}
                </td>

                <td className="px-4 py-4 text-slate-600">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <span>{customer.phone || "—"}</span>
                  </div>
                </td>

                <td className="px-4 py-4 text-slate-600">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-slate-400" />
                    <span>{customer.email || "—"}</span>
                  </div>
                </td>

                <td className="px-4 py-4 text-slate-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <span>
                      {[customer.city, customer.state].filter(Boolean).join(", ") || "—"}
                    </span>
                  </div>
                </td>

                <td className="px-4 py-4">
                  <StatusBadge status={customer.status} />
                </td>

                <td className="px-4 py-4 font-medium text-slate-900">
                  {customer.activeLoadsCount ?? 0}
                </td>

                <td className="px-4 py-4 font-medium text-slate-900">
                  {customer.completedLoadsCount ?? 0}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}