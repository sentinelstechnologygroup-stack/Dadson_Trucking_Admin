/**
 * Dispatch Map Route Intelligence Enhancement
 * Enriches dispatch map markers and popovers with route data
 */

/**
 * Enrich load with route intelligence for map display
 */
export function enrichLoadWithRoute(load, routeData = []) {
  const route = routeData.find(r => r.load_id === load.id);
  if (!route) return { ...load, _route: null };

  return {
    ...load,
    _route: {
      eta_status: route.eta_status,
      delay_minutes: route.delay_minutes || 0,
      current_eta: route.current_eta,
      lane_name: route.lane_name,
      route_progress: route.route_progress || 0,
    },
  };
}

/**
 * Get status color for map marker
 */
export function getRouteStatusColor(etaStatus) {
  const colors = {
    on_time: { bg: "#10b981", border: "#059669", text: "#fff" }, // Green
    at_risk: { bg: "#f59e0b", border: "#d97706", text: "#fff" }, // Amber
    delayed: { bg: "#ef4444", border: "#dc2626", text: "#fff" }, // Red
  };
  return colors[etaStatus] || colors.on_time;
}

/**
 * Format popover content for map with route intelligence
 */
export function formatMapPopover(load, route = null) {
  const baseInfo = [
    `Load #${load.load_number}`,
    load.driver_name ? `Driver: ${load.driver_name}` : null,
  ].filter(Boolean);

  if (!route) return baseInfo.join(" • ");

  const routeInfo = [
    route.lane_name,
    `ETA: ${route.current_eta ? new Date(route.current_eta).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}`,
    route.eta_status === "delayed" ? `Late: ${route.delay_minutes}m` : null,
    `Progress: ${route.route_progress}%`,
  ].filter(Boolean);

  return [baseInfo.join(" • "), routeInfo.join(" • ")].join("\n");
}

/**
 * Get indicator icon for route status
 */
export function getRouteStatusIcon(etaStatus) {
  const icons = {
    on_time: "✓", // Checkmark
    at_risk: "⚠", // Warning
    delayed: "!", // Exclamation
  };
  return icons[etaStatus] || "○";
}

/**
 * Determine map zoom level for route visualization
 * Centers on loads with delays/risks
 */
export function getRecommendedMapCenter(loads, routeData = []) {
  const enrichedLoads = loads.map(l => enrichLoadWithRoute(l, routeData));

  // Prioritize loads with route issues
  const problematicLoads = enrichedLoads.filter(l =>
    l._route && (l._route.eta_status === "delayed" || l._route.eta_status === "at_risk")
  );

  const targetLoads = problematicLoads.length > 0 ? problematicLoads : enrichedLoads.slice(0, 5);

  // Calculate average lat/lng (simplified - would use actual coordinates in production)
  // This is placeholder logic
  return {
    center: [39.8283, -98.5795], // US center point (fallback)
    zoom: problematicLoads.length > 0 ? 5 : 4,
  };
}