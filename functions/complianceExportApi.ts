import { getDataAccess, isBackendNotConfiguredError } from './_shared/dataSources.ts';
import { requireUser } from './_shared/auth.ts';
import { backendNotConfigured, getPositiveIntParam, getUrl, json, methodNotAllowed, serverError } from './_shared/http.ts';
import { createHandler } from "./_shared/handler";

export default createHandler(async (_req: Request) => {
  return {
    status: "BACKEND_NOT_CONFIGURED",
    endpoint: "complianceExportApi",
    message: "Compliance export backend wiring is pending Firebase integration.",
  };
});