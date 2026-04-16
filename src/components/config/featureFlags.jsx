/**
 * Feature Flags Configuration
 * Centralized feature toggles and functionality flags
 */

export const FEATURE_FLAGS = {
  ROUTE_INTELLIGENCE_ENABLED: true,
  ETA_TRACKING_ENABLED: true,
  DELAY_ALERTS_ENABLED: true,
  CORRIDOR_ANALYTICS_ENABLED: true,
  DOCUMENT_VALIDATION_ENABLED: true,
  DOCUMENT_QUALITY_SCANNING_ENABLED: true,
  AUTOMATIC_DUPLICATE_DETECTION_ENABLED: true,
  AUTO_SETTLEMENT_READY_CALC_ENABLED: true,
  SETTLEMENT_READINESS_CHECKLIST_ENABLED: true,
  AUDIT_LOGGING_ENABLED: true,
  ACTIVITY_TIMELINE_ENABLED: true,
  SIS_REPORTING_ENABLED: true,
  ADVANCED_ANALYTICS_ENABLED: true,
  DOCUMENT_COMPLIANCE_ANALYTICS_ENABLED: true,
};

export function isFeatureEnabled(featureKey) {
  return FEATURE_FLAGS[featureKey] === true;
}

export function getEnabledFeatures() {
  return Object.entries(FEATURE_FLAGS)
    .filter(([_, enabled]) => enabled)
    .map(([key]) => key);
}