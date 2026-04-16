/**
 * Route Intelligence Utilities
 * Functions for ETA calculation, delay detection, and route analysis
 */

/**
 * Calculate estimated travel time based on distance
 * Uses typical trucking speeds: 60 mph average
 */
export function estimateTravelTime(distanceMiles) {
  if (!distanceMiles) return null;
  const travelHours = distanceMiles / 60;
  return Math.round(travelHours * 60); // Returns minutes
}

/**
 * Format travel time for display
 */
export function formatTravelTime(minutes) {
  if (!minutes) return "—";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

/**
 * Calculate ETA based on current progress and delay factors
 */
export function calculateCurrentETA(plannedDeliveryTime, routeProgress, delayFactor = 1) {
  if (!plannedDeliveryTime) return null;
  
  const planned = new Date(plannedDeliveryTime);
  const now = new Date();
  
  // If route is complete, return planned time
  if (routeProgress >= 100) return planned;
  
  // Calculate delay based on progress vs time elapsed
  const delayMinutes = (100 - routeProgress) * delayFactor;
  const eta = new Date(planned.getTime() + delayMinutes * 60000);
  
  return eta;
}

/**
 * Determine ETA status
 */
export function getETAStatus(plannedDeliveryTime, currentETA) {
  if (!plannedDeliveryTime || !currentETA) return "on_time";
  
  const planned = new Date(plannedDeliveryTime);
  const current = new Date(currentETA);
  const diffMinutes = (current - planned) / (1000 * 60);
  
  if (diffMinutes <= 0) return "on_time";
  if (diffMinutes <= 30) return "at_risk";
  return "delayed";
}

/**
 * Calculate delay in minutes
 */
export function calculateDelayMinutes(plannedDeliveryTime, currentETA) {
  if (!plannedDeliveryTime || !currentETA) return 0;
  
  const planned = new Date(plannedDeliveryTime);
  const current = new Date(currentETA);
  const delayMinutes = Math.max(0, (current - planned) / (1000 * 60));
  
  return Math.round(delayMinutes);
}

/**
 * Format lane name from city/state pairs
 */
export function formatLaneName(originCity, originState, destCity, destState) {
  return `${originCity}, ${originState} → ${destCity}, ${destState}`;
}

/**
 * Extract lane key for grouping
 */
export function getLaneKey(originCity, originState, destCity, destState) {
  return `${originCity}|${originState}|${destCity}|${destState}`;
}

/**
 * Get ETA status color for UI
 */
export function getETAStatusColor(status) {
  const colors = {
    on_time: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", dot: "bg-emerald-500" },
    at_risk: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", dot: "bg-amber-500" },
    delayed: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", dot: "bg-red-500" },
  };
  return colors[status] || colors.on_time;
}

/**
 * Get ETA status label
 */
export function getETAStatusLabel(status) {
  const labels = {
    on_time: "On Time",
    at_risk: "At Risk",
    delayed: "Delayed",
  };
  return labels[status] || "Unknown";
}

/**
 * Check if route should trigger delay alert
 */
export function shouldTriggerDelayAlert(etaStatus, delayMinutes, previousAlert) {
  if (previousAlert) return false; // Already alerted
  if (etaStatus === "on_time") return false;
  if (delayMinutes < 15) return false; // Only alert for 15+ min delays
  return true;
}

/**
 * Estimate delay risk based on progress
 */
export function estimateDelayRisk(routeProgress, currentETA, plannedDeliveryTime) {
  if (!currentETA || !plannedDeliveryTime) return "low";
  
  const delayMinutes = calculateDelayMinutes(plannedDeliveryTime, currentETA);
  
  if (delayMinutes <= 0) return "low";
  if (delayMinutes <= 30) return "medium";
  return "high";
}

/**
 * Calculate on-time percentage for corridor
 */
export function calculateOnTimePercentage(onTimeCount, totalCount) {
  if (totalCount === 0) return 100;
  return Math.round((onTimeCount / totalCount) * 100);
}