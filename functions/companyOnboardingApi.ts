import { getDataAccess, isBackendNotConfiguredError, type OnboardingInput } from './_shared/dataSources.ts';
import { badRequest, backendNotConfigured, json, methodNotAllowed, parseJsonBody, serverError } from './_shared/http.ts';
import { createHandler } from "./_shared/handler";

export default createHandler(async (_req: Request) => {
  return {
    status: "BACKEND_NOT_CONFIGURED",
    endpoint: "companyOnboardingApi",
    message: "Company onboarding backend wiring is pending Firebase integration.",
  };
});
