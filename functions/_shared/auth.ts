import { getDataAccess, isBackendNotConfiguredError, type PlatformUser } from './dataSources.ts';
import { backendNotConfigured, unauthorized } from './http.ts';

export async function requireUser(req: Request, feature: string): Promise<{ response?: Response; user?: PlatformUser }> {
  try {
    const dataAccess = getDataAccess();
    const user = await dataAccess.getCurrentUser(req);
    if (!user) {
      return { response: unauthorized() };
    }
    return { user };
  } catch (error) {
    if (isBackendNotConfiguredError(error)) {
      return { response: backendNotConfigured(feature) };
    }
    throw error;
  }
}
