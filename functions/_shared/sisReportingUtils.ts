/**
 * SIS Reporting Utilities
 * Transforms operational data into report-ready formats for Sentinels Intelligence Suite
 */

/**
 * Build operational performance report data
 */
export function buildOperationalPerformanceReport(loads, drivers, events) {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const recentLoads = loads.filter(l => new Date(l.created_date) >= thirtyDaysAgo);
  const completedLoads = recentLoads.filter(l => ["delivered", "pod_complete", "closed"].includes(l.status));
  const exceptionalLoads = recentLoads.filter(l => l.status === "exception");

  const avgDeliveryDays = (() => {
    if (completedLoads.length === 0) return 0;
    const totalDays = completedLoads.reduce((sum, l) => {
      if (l.pickup_date && l.delivery_date) {
        const diff = new Date(l.delivery_date) - new Date(l.pickup_date);
        return sum + (diff / (1000 * 60 * 60 * 24));
      }
      return sum;
    }, 0);
    return Math.round((totalDays / completedLoads.length) * 10) / 10;
  })();

  return {
    report_type: "operational_performance",
    period: { start: thirtyDaysAgo.toISOString(), end: now.toISOString() },
    metrics: {
      total_loads: recentLoads.length,
      completed_loads: completedLoads.length,
      completion_rate: recentLoads.length > 0 ? Math.round((completedLoads.length / recentLoads.length) * 100) : 0,
      exceptional_loads: exceptionalLoads.length,
      avg_delivery_days: avgDeliveryDays,
      active_drivers: drivers.filter(d => d.status === "on_load").length,
      total_drivers: drivers.length,
    },
    events_summary: {
      total_events: events.length,
      by_type: aggregateEventsByType(events),
    },
  };
}

/**
 * Build driver performance report data
 */
export function buildDriverPerformanceReport(drivers, loads, events) {
  const driverMetrics = drivers.map(driver => {
    const driverLoads = loads.filter(l => l.driver_id === driver.id);
    const completedLoads = driverLoads.filter(l => ["delivered", "pod_complete", "closed"].includes(l.status));
    const onTimeLoads = completedLoads.filter(l => {
      if (!l.delivery_date) return false;
      return new Date(l.updated_date) <= new Date(l.delivery_date);
    });

    return {
      driver_id: driver.id,
      driver_name: driver.name,
      status: driver.status,
      total_loads: driverLoads.length,
      completed_loads: completedLoads.length,
      on_time_count: onTimeLoads.length,
      on_time_rate: completedLoads.length > 0 ? Math.round((onTimeLoads.length / completedLoads.length) * 100) : 0,
      avg_revenue_per_load: completedLoads.length > 0 
        ? Math.round(driverLoads.reduce((sum, l) => sum + (l.rate || 0), 0) / completedLoads.length)
        : 0,
    };
  }).filter(d => d.total_loads > 0);

  return {
    report_type: "driver_performance",
    generated_at: new Date().toISOString(),
    driver_count: driverMetrics.length,
    drivers: driverMetrics.sort((a, b) => b.total_loads - a.total_loads),
  };
}

/**
 * Build document compliance report data
 */
export function buildDocumentComplianceReport(loads, documents) {
  const totalLoads = loads.filter(l => !["draft", "cancelled"].includes(l.status)).length;

  const metrics = {
    total_loads: totalLoads,
    bol_compliance: {
      compliant: loads.filter(l => l.has_bol).length,
      rate: totalLoads > 0 ? Math.round((loads.filter(l => l.has_bol).length / totalLoads) * 100) : 0,
    },
    pod_compliance: {
      compliant: loads.filter(l => l.has_pod).length,
      rate: totalLoads > 0 ? Math.round((loads.filter(l => l.has_pod).length / totalLoads) * 100) : 0,
    },
    signature_compliance: {
      driver: loads.filter(l => l.has_driver_signature).length,
      receiver: loads.filter(l => l.has_receiver_signature).length,
      both: loads.filter(l => l.has_driver_signature && l.has_receiver_signature).length,
      rate: totalLoads > 0 ? Math.round((loads.filter(l => l.has_driver_signature && l.has_receiver_signature).length / totalLoads) * 100) : 0,
    },
    document_status: {
      total_documents: documents.length,
      approved: documents.filter(d => d.status === "approved").length,
      rejected: documents.filter(d => d.status === "rejected").length,
      pending: documents.filter(d => d.status === "pending" || d.status === "needs_review").length,
      rejection_rate: documents.length > 0 ? Math.round((documents.filter(d => d.status === "rejected").length / documents.length) * 100) : 0,
    },
  };

  return {
    report_type: "document_compliance",
    generated_at: new Date().toISOString(),
    metrics,
  };
}

/**
 * Build settlement efficiency report data
 */
export function buildSettlementEfficiencyReport(loads, settlements) {
  const settledLoads = loads.filter(l => {
    const isDelivered = ["delivered", "pod_complete", "closed"].includes(l.status);
    const hasAllDocs = l.has_bol && l.has_pod && l.has_driver_signature && l.has_receiver_signature;
    return isDelivered && hasAllDocs;
  });

  const settlementsData = settlements.map(s => ({
    settlement_id: s.id,
    driver_name: s.driver_name,
    period_start: s.period_start,
    period_end: s.period_end,
    load_count: s.load_count,
    gross_amount: s.gross_amount,
    deductions: s.deductions,
    net_amount: s.net_amount,
    status: s.status,
    processing_days: s.period_start && s.created_date
      ? Math.round((new Date(s.created_date) - new Date(s.period_end)) / (1000 * 60 * 60 * 24))
      : 0,
  }));

  const avgProcessingDays = settlementsData.length > 0
    ? Math.round(settlementsData.reduce((sum, s) => sum + s.processing_days, 0) / settlementsData.length)
    : 0;

  return {
    report_type: "settlement_efficiency",
    generated_at: new Date().toISOString(),
    metrics: {
      total_loads: loads.length,
      settlement_ready_loads: settledLoads.length,
      settlement_ready_rate: loads.length > 0 ? Math.round((settledLoads.length / loads.length) * 100) : 0,
      total_settlements: settlements.length,
      pending_settlements: settlements.filter(s => s.status === "pending").length,
      approved_settlements: settlements.filter(s => s.status === "approved").length,
      paid_settlements: settlements.filter(s => s.status === "paid").length,
      avg_processing_days: avgProcessingDays,
      total_settled_amount: settlements.reduce((sum, s) => sum + (s.net_amount || 0), 0),
    },
    recent_settlements: settlementsData.slice(0, 20),
  };
}

/**
 * Build fleet maintenance report data
 */
export function buildFleetMaintenanceReport(vehicles, maintenanceHistory, maintenanceSchedules) {
  const vehicleMaintenanceMap = {};

  vehicles.forEach(v => {
    const schedules = maintenanceSchedules.filter(s => s.vehicle_id === v.id);
    const history = maintenanceHistory.filter(h => h.vehicle_id === v.id);

    const overdueTasks = schedules.filter(s => s.status === "overdue").length;
    const dueSoonTasks = schedules.filter(s => s.status === "due_soon").length;

    vehicleMaintenanceMap[v.id] = {
      truck_id: v.truck_id,
      status: v.status,
      current_mileage: v.current_mileage,
      total_service_records: history.length,
      total_cost: history.reduce((sum, h) => sum + (h.cost || 0), 0),
      scheduled_tasks: schedules.length,
      overdue_tasks: overdueTasks,
      due_soon_tasks: dueSoonTasks,
      alert_level: overdueTasks > 0 ? "critical" : dueSoonTasks > 0 ? "warning" : "normal",
    };
  });

  const criticalVehicles = Object.values(vehicleMaintenanceMap).filter((v: any) => v.alert_level === "critical");
  const totalScheduledTasks = Object.values(vehicleMaintenanceMap).reduce((sum: number, v: any) => sum + v.scheduled_tasks, 0);
  const totalOverdueTasks = Object.values(vehicleMaintenanceMap).reduce((sum: number, v: any) => sum + v.overdue_tasks, 0);

  return {
    report_type: "fleet_maintenance",
    generated_at: new Date().toISOString(),
    fleet_summary: {
      total_vehicles: vehicles.length,
      critical_vehicles: criticalVehicles.length,
      total_scheduled_tasks: totalScheduledTasks,
      overdue_tasks: totalOverdueTasks,
      total_maintenance_cost: maintenanceHistory.reduce((sum, h) => sum + (h.cost || 0), 0),
    },
    vehicles: Object.values(vehicleMaintenanceMap),
  };
}

/**
 * Aggregate events by type
 */
function aggregateEventsByType(events) {
  const aggregated = {};
  events.forEach(e => {
    aggregated[e.event_type] = (aggregated[e.event_type] || 0) + 1;
  });
  return aggregated;
}

/**
 * Build comprehensive SIS data package
 */
export function buildSisDataPackage(loads, drivers, documents, settlements, vehicles, maintenanceHistory, maintenanceSchedules, events) {
  return {
    integration_version: "1.0",
    generated_at: new Date().toISOString(),
    data_timestamp: new Date().toISOString(),
    reports: {
      operational_performance: buildOperationalPerformanceReport(loads, drivers, events),
      driver_performance: buildDriverPerformanceReport(drivers, loads, events),
      document_compliance: buildDocumentComplianceReport(loads, documents),
      settlement_efficiency: buildSettlementEfficiencyReport(loads, settlements),
      fleet_maintenance: buildFleetMaintenanceReport(vehicles, maintenanceHistory, maintenanceSchedules),
    },
  };
}
