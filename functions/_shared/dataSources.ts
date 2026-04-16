export type PlatformUser = {
  id: string;
  email?: string;
  role?: string;
  company_id?: string;
};

export type LoadRecord = Record<string, any>;
export type DriverRecord = Record<string, any>;
export type CustomerRecord = Record<string, any>;
export type ComplianceRecord = Record<string, any>;
export type EventRecord = Record<string, any>;
export type DocumentRecord = Record<string, any>;
export type SettlementRecord = Record<string, any>;
export type VehicleRecord = Record<string, any>;
export type MaintenanceHistoryRecord = Record<string, any>;
export type MaintenanceScheduleRecord = Record<string, any>;
export type CompanyRecord = Record<string, any>;

export type OnboardingInput = {
  company_name: string;
  dot_number: string;
  mc_number?: string;
  company_address?: string;
  company_city?: string;
  company_state?: string;
  company_zip?: string;
  primary_contact_name: string;
  email: string;
  phone?: string;
};

export interface DataAccessContext {
  getCurrentUser(req: Request): Promise<PlatformUser | null>;
  inviteUser(email: string, role: string, companyId?: string): Promise<void>;
  createCompany(input: OnboardingInput): Promise<CompanyRecord>;
  listLoads(limit?: number): Promise<LoadRecord[]>;
  listDrivers(limit?: number): Promise<DriverRecord[]>;
  listCustomers(limit?: number): Promise<CustomerRecord[]>;
  listCompliance(limit?: number): Promise<ComplianceRecord[]>;
  listEvents(limit?: number): Promise<EventRecord[]>;
  listDocuments(limit?: number): Promise<DocumentRecord[]>;
  listSettlements(limit?: number): Promise<SettlementRecord[]>;
  listVehicles(limit?: number): Promise<VehicleRecord[]>;
  listMaintenanceHistory(limit?: number): Promise<MaintenanceHistoryRecord[]>;
  listMaintenanceSchedules(limit?: number): Promise<MaintenanceScheduleRecord[]>;
}

class NotConfiguredError extends Error {
  constructor(method: string) {
    super(`Canonical backend not configured for ${method}`);
    this.name = 'NotConfiguredError';
  }
}

function fail(method: string): Promise<never> {
  return Promise.reject(new NotConfiguredError(method));
}

const notConfiguredDataAccess: DataAccessContext = {
  getCurrentUser() {
    return fail('getCurrentUser');
  },
  inviteUser() {
    return fail('inviteUser');
  },
  createCompany() {
    return fail('createCompany');
  },
  listLoads() {
    return fail('listLoads');
  },
  listDrivers() {
    return fail('listDrivers');
  },
  listCustomers() {
    return fail('listCustomers');
  },
  listCompliance() {
    return fail('listCompliance');
  },
  listEvents() {
    return fail('listEvents');
  },
  listDocuments() {
    return fail('listDocuments');
  },
  listSettlements() {
    return fail('listSettlements');
  },
  listVehicles() {
    return fail('listVehicles');
  },
  listMaintenanceHistory() {
    return fail('listMaintenanceHistory');
  },
  listMaintenanceSchedules() {
    return fail('listMaintenanceSchedules');
  },
};

export function getDataAccess(): DataAccessContext {
  return notConfiguredDataAccess;
}

export function isBackendNotConfiguredError(error: unknown): boolean {
  return error instanceof Error && error.name === 'NotConfiguredError';
}
