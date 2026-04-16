// functions/_shared/handler.ts
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type JsonObject = { [key: string]: JsonValue };

export type HandlerResult = JsonObject;

export type RequestHandler = (req: Request) => Promise<HandlerResult> | HandlerResult;

export function jsonResponse(body: HandlerResult, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

export function errorResponse(message: string, status = 500): Response {
  return jsonResponse(
    {
      ok: false,
      error: message,
    },
    status
  );
}

export function createHandler(handler: RequestHandler) {
  return async function requestHandler(req: Request): Promise<Response> {
    try {
      const result = await handler(req);

      return jsonResponse({
        ok: true,
        ...result,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Internal server error";
      return errorResponse(message, 500);
    }
  };
}