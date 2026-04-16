/**
 * Data export utilities for CSV and JSON formats
 */

/**
 * Convert array of objects to CSV string
 */
export function convertToCSV(data, headers = null) {
  if (!Array.isArray(data) || data.length === 0) {
    return '';
  }

  // Determine headers from first object or use provided headers
  const csvHeaders = headers || Object.keys(data[0]);
  
  // CSV header row
  const headerRow = csvHeaders.map(h => `"${h}"`).join(',');
  
  // CSV data rows
  const dataRows = data.map(row =>
    csvHeaders.map(header => {
      const value = row[header];
      if (value === null || value === undefined) return '""';
      const stringValue = String(value).replace(/"/g, '""');
      return `"${stringValue}"`;
    }).join(',')
  );

  return [headerRow, ...dataRows].join('\n');
}

/**
 * Download data as CSV file
 */
export function downloadCSV(data, filename, headers = null) {
  const csv = convertToCSV(data, headers);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Download data as JSON file
 */
export function downloadJSON(data, filename) {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Format data for export by selecting relevant fields
 */
export function formatLoadsForExport(loads) {
  return loads.map(l => ({
    load_number: l.load_number,
    status: l.status,
    driver_name: l.driver_name,
    origin_city: l.origin_city,
    origin_state: l.origin_state,
    destination_city: l.destination_city,
    destination_state: l.destination_state,
    pickup_date: l.pickup_date,
    delivery_date: l.delivery_date,
    rate: l.rate,
    miles: l.miles,
    has_bol: l.has_bol ? 'Yes' : 'No',
    has_pod: l.has_pod ? 'Yes' : 'No',
    created_date: l.created_date,
  }));
}

export function formatDriversForExport(drivers) {
  return drivers.map(d => ({
    name: d.name,
    phone: d.phone,
    email: d.email,
    license_number: d.license_number,
    license_state: d.license_state,
    license_expiry: d.license_expiry,
    status: d.status,
    employment_status: d.employment_status,
    truck_number: d.truck_number,
    hire_date: d.hire_date,
  }));
}

export function formatCustomersForExport(customers) {
  return customers.map(c => ({
    company_name: c.company_name,
    contact_name: c.contact_name,
    phone: c.phone,
    email: c.email,
    billing_city: c.billing_city,
    billing_state: c.billing_state,
    status: c.status,
    created_date: c.created_date,
  }));
}

export function formatSettlementsForExport(settlements) {
  return settlements.map(s => ({
    driver_name: s.driver_name,
    period_start: s.period_start,
    period_end: s.period_end,
    load_count: s.load_count,
    gross_amount: s.gross_amount,
    deductions: s.deductions,
    net_amount: s.net_amount,
    status: s.status,
  }));
}

export function formatMaintenanceForExport(maintenance) {
  return maintenance.map(m => ({
    truck_id: m.truck_id,
    service_type: m.service_type_label || m.service_type,
    service_date: m.service_date,
    mileage_at_service: m.mileage_at_service,
    cost: m.cost,
    vendor: m.vendor,
    description: m.description,
  }));
}

export function formatComplianceForExport(compliance) {
  return compliance.map(c => ({
    driver_name: c.driver_name,
    document_type: c.document_type_label || c.document_type,
    expiration_date: c.expiration_date,
    status: c.status,
    uploaded_date: c.uploaded_date,
  }));
}

export function formatEventsForExport(events) {
  return events.map(e => ({
    event_type: e.event_type,
    timestamp: e.timestamp,
    load_number: e.load_number || '',
    driver_name: e.driver_name || '',
    user_name: e.user_name || '',
    user_email: e.user_email || '',
    details: JSON.stringify(e.details || {}),
  }));
}