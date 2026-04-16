import { format } from "date-fns";
import {
  Plus, UserCheck, Eye, FileText, PenLine, User, CheckCircle2,
  FileCheck, DollarSign, AlertTriangle, Package, Clock
} from "lucide-react";

function buildTimeline(load, documents, issues) {
  const events = [];

  const push = (icon, color, bg, label, detail, date) => {
    if (!date) return;
    events.push({ icon, color, bg, label, detail, date: new Date(date) });
  };

  // Always present
  push(Plus,         "text-slate-600", "bg-slate-100",   "Load Created",            `#${load.load_number}`,         load.created_date);
  push(UserCheck,    "text-blue-600",  "bg-blue-100",    "Driver Assigned",          load.driver_name || "Unknown",  load.driver_id ? load.created_date : null);

  // Status-driven events
  const statusTimes = {
    at_pickup:    { icon: Package,      color: "text-violet-600", bg: "bg-violet-100",  label: "Driver at Pickup"      },
    in_transit:   { icon: Package,      color: "text-amber-600",  bg: "bg-amber-100",   label: "Load In Transit"       },
    at_delivery:  { icon: Package,      color: "text-orange-600", bg: "bg-orange-100",  label: "Driver at Delivery"    },
    delivered:    { icon: CheckCircle2, color: "text-emerald-600",bg: "bg-emerald-100", label: "Delivery Completed"    },
    awaiting_docs:{ icon: Clock,        color: "text-orange-600", bg: "bg-orange-100",  label: "Awaiting Documents"    },
    needs_review: { icon: Eye,          color: "text-amber-600",  bg: "bg-amber-100",   label: "Flagged for Review"    },
    pod_complete: { icon: FileCheck,    color: "text-emerald-600",bg: "bg-emerald-100", label: "POD Complete"          },
    closed:       { icon: CheckCircle2, color: "text-slate-600",  bg: "bg-slate-100",   label: "Load Closed"           },
    exception:    { icon: AlertTriangle,"color": "text-red-600",  bg: "bg-red-100",     label: "Exception Reported"    },
  };

  const current = statusTimes[load.status];
  if (current) {
    push(current.icon, current.color, current.bg, current.label, `Status: ${load.status}`, load.updated_date);
  }

  // Document events
  documents.forEach(doc => {
    const typeLabel = { bol: "BOL Uploaded", pod: "POD Uploaded", signature: "Signature Uploaded", photo: "Photo Uploaded", other: "Document Uploaded" }[doc.type] || "Document Uploaded";
    push(FileText, "text-blue-600", "bg-blue-100", typeLabel, doc.driver_name || "Unknown", doc.created_date);
  });

  // Document flags
  if (load.has_bol)              push(FileCheck, "text-emerald-600", "bg-emerald-100", "BOL Confirmed",           "Bill of Lading on file",  load.updated_date);
  if (load.has_driver_signature) push(PenLine,   "text-blue-600",    "bg-blue-100",    "Driver Signature",        "Signature captured",      load.updated_date);
  if (load.has_receiver_signature) push(User,    "text-violet-600",  "bg-violet-100",  "Receiver Signature",      "Receiver signed",         load.updated_date);
  if (load.has_pod)              push(FileCheck, "text-emerald-600", "bg-emerald-100", "POD Complete",            "Proof of delivery on file",load.updated_date);

  // Issues
  issues.forEach(issue => {
    push(AlertTriangle, "text-red-600", "bg-red-100", `Issue: ${issue.category?.replace(/_/g, " ")}`, issue.description || "Reported", issue.created_date);
  });

  return events.sort((a, b) => a.date - b.date);
}

export default function StatusTimeline({ load, documents, issues }) {
  const events = buildTimeline(load, documents, issues);

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
        <Clock className="w-4 h-4 text-slate-400" />
        <h2 className="text-sm font-semibold text-slate-900">Load Timeline</h2>
        <span className="ml-auto text-xs text-slate-400">{events.length} events</span>
      </div>

      <div className="p-5">
        {events.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">No timeline events yet</p>
        ) : (
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-4 top-0 bottom-0 w-px bg-slate-100" />

            <div className="space-y-4">
              {events.map((ev, i) => {
                const Icon = ev.icon;
                return (
                  <div key={i} className="flex items-start gap-4 pl-2">
                    <div className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${ev.bg}`}>
                      <Icon className={`w-3 h-3 ${ev.color}`} />
                    </div>
                    <div className="flex-1 min-w-0 pb-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-800">{ev.label}</p>
                        <span className="text-xs text-slate-400 whitespace-nowrap flex-shrink-0">
                          {format(ev.date, "MMM d, h:mm a")}
                        </span>
                      </div>
                      {ev.detail && <p className="text-xs text-slate-500 mt-0.5 capitalize">{ev.detail}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}