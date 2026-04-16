/**
 * Document Validation Utilities
 * Provides validation logic for document intelligence
 */

/**
 * Validate document against requirements
 */
export function validateDocument(document) {
  const issues = [];
  const validationResult = {
    status: "valid",
    issues: [],
    quality_score: 100,
    signature_detected: false,
  };

  // Check file quality
  if (!document.file_url) {
    issues.push("corrupted_file");
    validationResult.quality_score = 0;
  }

  // Check for low quality (placeholder - in production, would analyze image)
  if (document.file_url && document.file_url.includes("blur")) {
    issues.push("low_image_quality");
    validationResult.quality_score = 45;
  }

  // Signature validation for signature documents
  if (document.type === "signature" && !document.signature_detected) {
    issues.push("signature_missing");
  }

  // POD specific validation
  if (document.type === "pod") {
    if (!document.file_url) issues.push("missing_required_field");
  }

  // BOL specific validation
  if (document.type === "bol") {
    if (!document.file_url) issues.push("missing_required_field");
  }

  // Set validation status
  if (issues.length > 0) {
    validationResult.status = issues.some(i => ["corrupted_file", "unreadable_content"].includes(i))
      ? "invalid"
      : "flagged";
  }

  validationResult.issues = issues;
  return validationResult;
}

/**
 * Check if load has all required documents for settlement
 */
export function checkDocumentReadiness(load, documents = []) {
  const checklist = {
    bol: {
      required: true,
      present: documents.some(d => d.load_id === load.id && d.type === "bol" && d.status === "approved"),
      status: "missing",
    },
    driver_signature: {
      required: true,
      present: documents.some(d => d.load_id === load.id && d.type === "signature" && d.driver_id === load.driver_id && d.status === "approved"),
      status: "missing",
    },
    receiver_signature: {
      required: true,
      present: documents.some(d => d.load_id === load.id && d.type === "signature" && !d.driver_id && d.status === "approved"),
      status: "missing",
    },
    pod: {
      required: true,
      present: documents.some(d => d.load_id === load.id && d.type === "pod" && d.status === "approved"),
      status: "missing",
    },
  };

  // Update status for each item
  Object.keys(checklist).forEach(key => {
    const item = checklist[key];
    if (!item.present) {
      item.status = "missing";
    } else {
      item.status = "approved";
    }
  });

  // Calculate overall readiness
  const allRequired = Object.values(checklist).filter(i => i.required);
  const allPresent = allRequired.every(i => i.present);

  return {
    checklist,
    is_ready: allPresent,
    missing_items: Object.entries(checklist)
      .filter(([_, item]) => item.required && !item.present)
      .map(([key]) => key),
  };
}

/**
 * Get document issue description
 */
export function getDocumentIssueLabel(issue) {
  const labels = {
    missing_required_field: "Missing required field",
    low_image_quality: "Low image quality - hard to read",
    signature_missing: "Signature not found in document",
    duplicate_detected: "Possible duplicate upload",
    wrong_load_id: "Document linked to wrong load",
    unreadable_content: "Document content unreadable",
    corrupted_file: "File corrupted or invalid",
  };
  return labels[issue] || issue;
}

/**
 * Get validation status color/styling
 */
export function getValidationStatusColor(status) {
  const colors = {
    valid: { bg: "bg-emerald-100", text: "text-emerald-700", dot: "bg-emerald-500" },
    flagged: { bg: "bg-amber-100", text: "text-amber-700", dot: "bg-amber-500" },
    invalid: { bg: "bg-red-100", text: "text-red-700", dot: "bg-red-500" },
    pending: { bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400" },
  };
  return colors[status] || colors.pending;
}

/**
 * Calculate settlement delay risk based on documents
 */
export function calculateDocumentDelayRisk(load, documents = []) {
  const readiness = checkDocumentReadiness(load, documents);

  if (readiness.is_ready) {
    return { risk_level: "none", risk_score: 0 };
  }

  const missingCount = readiness.missing_items.length;
  const riskScore = (missingCount / 4) * 100; // Max 4 documents

  let riskLevel = "none";
  if (riskScore > 75) riskLevel = "critical";
  else if (riskScore > 50) riskLevel = "high";
  else if (riskScore > 25) riskLevel = "medium";

  return { risk_level: riskLevel, risk_score: Math.round(riskScore) };
}

/**
 * Get compliance metrics for analytics
 */
export function calculateDocumentMetrics(loads = [], documents = []) {
  const readyForSettlement = loads.filter(l => {
    const readiness = checkDocumentReadiness(l, documents);
    return readiness.is_ready;
  }).length;

  const complianceRate = loads.length > 0 ? Math.round((readyForSettlement / loads.length) * 100) : 0;

  const approvedDocs = documents.filter(d => d.status === "approved").length;
  const rejectedDocs = documents.filter(d => d.status === "rejected").length;
  const flaggedDocs = documents.filter(d => d.validation_status === "flagged").length;

  return {
    document_compliance_rate: complianceRate,
    total_documents: documents.length,
    approved_count: approvedDocs,
    rejected_count: rejectedDocs,
    flagged_count: flaggedDocs,
    rejection_rate: documents.length > 0 ? Math.round((rejectedDocs / documents.length) * 100) : 0,
  };
}