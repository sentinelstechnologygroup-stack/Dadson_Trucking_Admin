// src/services/platformGateway.js
export class BackendNotConfiguredError extends Error {
  constructor(message = "Backend repository has not been configured yet.") {
    super(message);
    this.name = "BackendNotConfiguredError";
  }
}

function placeholderRepo(name) {
  return new Proxy(
    {},
    {
      get(_target, prop) {
        if (typeof prop !== "string") return undefined;
        return async function placeholderMethod() {
          throw new BackendNotConfiguredError(`${name}.${prop} is not wired to Firebase yet.`);
        };
      },
    }
  );
}

export const companyRepo = placeholderRepo("companyRepo");
export const customersRepo = placeholderRepo("customersRepo");
export const documentsRepo = placeholderRepo("documentsRepo");
export const issuesRepo = placeholderRepo("issuesRepo");
export const maintenanceRepo = placeholderRepo("maintenanceRepo");
export const notificationsRepo = placeholderRepo("notificationsRepo");
export const settlementsRepo = placeholderRepo("settlementsRepo");
export const complianceRepo = placeholderRepo("complianceRepo");
export const loadsRepo = placeholderRepo("loadsRepo");
