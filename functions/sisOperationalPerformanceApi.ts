import { getDataAccess, isBackendNotConfiguredError } from './_shared/dataSources.ts';
import { requireUser } from './_shared/auth.ts';
import { buildOperationalPerformanceReport } from './_shared/sisReportingUtils.ts';
import { backendNotConfigured, json, methodNotAllowed, serverError } from './_shared/http.ts';
import { createHandler } from "./_shared/handler";

export default createHandler(async (_req: Request) => {
  return {
    status: "SIS_ENGINE_READY",
    endpoint: "sisOperationalPerformanceApi",
    message: "Operational performance reporting will be wired to Firebase-backed repositories in the next phase.",
  };
});