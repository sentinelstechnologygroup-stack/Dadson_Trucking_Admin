import { AlertTriangle, AlertCircle, CheckCircle2 } from "lucide-react";

/**
 * Generate document intelligence alerts for the alerts panel
 */
export function generateDocumentIntelligenceAlerts(loads = [], documents = []) {
  const alerts = [];

  // For each load, check document readiness
  loads.forEach(load => {
    // Check for missing critical documents
    const bol = documents.find(d => d.load_id === load.id && d.type === "bol");
    const pod = documents.find(d => d.load_id === load.id && d.type === "pod");
    const driverSig = documents.find(d => d.load_id === load.id && d.type === "signature" && d.driver_id === load.driver_id);
    const receiverSig = documents.find(d => d.load_id === load.id && d.type === "signature" && !d.driver_id);

    // If delivered but missing POD
    if (["delivered", "pod_complete", "closed"].includes(load.status)) {
      if (!pod || pod.status !== "approved") {
        alerts.push({
          type: "document_missing",
          load_id: load.id,
          load_number: load.load_number,
          message: "POD missing after delivery",
          severity: "high",
        });
      }

      if (!receiverSig || receiverSig.status !== "approved") {
        alerts.push({
          type: "document_missing",
          load_id: load.id,
          load_number: load.load_number,
          message: "Receiver signature missing",
          severity: "high",
        });
      }
    }

    // Check for unreadable documents
    documents
      .filter(d => d.load_id === load.id)
      .forEach(doc => {
        if (doc.validation_issues?.includes("low_image_quality")) {
          alerts.push({
            type: "document_quality",
            load_id: load.id,
            load_number: load.load_number,
            message: `${doc.type} document unreadable (${doc.quality_score}% quality)`,
            severity: "medium",
          });
        }

        if (doc.validation_issues?.includes("unreadable_content")) {
          alerts.push({
            type: "document_quality",
            load_id: load.id,
            load_number: load.load_number,
            message: `${doc.type} document content unreadable`,
            severity: "high",
          });
        }
      });

    // Check for duplicates
    const duplicates = documents.filter(d => d.load_id === load.id && d.is_duplicate);
    if (duplicates.length > 0) {
      alerts.push({
        type: "document_duplicate",
        load_id: load.id,
        load_number: load.load_number,
        message: `Duplicate ${duplicates[0].type} detected`,
        severity: "medium",
      });
    }
  });

  return alerts;
}

export default function DocumentIntelligenceAlert({ alert }) {
  const iconMap = {
    document_missing: <AlertTriangle className="w-4 h-4 text-red-500" />,
    document_quality: <AlertCircle className="w-4 h-4 text-amber-500" />,
    document_duplicate: <AlertCircle className="w-4 h-4 text-amber-500" />,
  };

  const severityColor = {
    critical: "border-red-200 bg-red-50",
    high: "border-orange-200 bg-orange-50",
    medium: "border-amber-200 bg-amber-50",
    low: "border-blue-200 bg-blue-50",
  };

  return (
    <div className={`flex items-start gap-3 p-3 border rounded-lg ${severityColor[alert.severity] || severityColor.medium}`}>
      <div className="flex-shrink-0 mt-0.5">{iconMap[alert.type]}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-slate-900">
          Load #{alert.load_number}
        </p>
        <p className="text-xs text-slate-700 mt-0.5">{alert.message}</p>
      </div>
    </div>
  );
}