import { getDataAccess, isBackendNotConfiguredError } from './_shared/dataSources.ts';
import { requireUser } from './_shared/auth.ts';
import { backendNotConfigured, getPositiveIntParam, json, methodNotAllowed, serverError } from './_shared/http.ts';
import { createHandler } from "./_shared/handler";

export default createHandler(async (_req: Request) => {
  return {
    status: "BACKEND_NOT_CONFIGURED",
    endpoint: "maintenanceExportApi",
    message: "Maintenance export backend wiring is pending Firebase integration.",
  };
});