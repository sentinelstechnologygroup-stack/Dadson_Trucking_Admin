export type JsonRecord = Record<string, unknown>;

export function json(data: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(data, null, 2), { ...init, headers });
}

export function methodNotAllowed(allowed: string[]): Response {
  return json({ error: 'Method not allowed', allowed }, { status: 405, headers: { allow: allowed.join(', ') } });
}

export function unauthorized(message = 'Unauthorized'): Response {
  return json({ error: message }, { status: 401 });
}

export function badRequest(message: string, details?: unknown): Response {
  return json({ error: message, details }, { status: 400 });
}

export function backendNotConfigured(feature: string): Response {
  return json(
    {
      error: 'Backend not configured',
      feature,
      message: 'This sanitized function is ready for canonical backend wiring, but no data provider has been configured yet.',
    },
    { status: 501 },
  );
}

export function serverError(error: unknown): Response {
  const message = error instanceof Error ? error.message : 'Unknown server error';
  return json({ error: message }, { status: 500 });
}

export async function parseJsonBody<T>(req: Request): Promise<T> {
  const contentType = req.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Expected application/json request body');
  }
  return (await req.json()) as T;
}

export function getUrl(req: Request): URL {
  return new URL(req.url);
}

export function getPositiveIntParam(url: URL, key: string, fallback: number): number {
  const raw = url.searchParams.get(key);
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed) || parsed <= 0) return fallback;
  return parsed;
}
