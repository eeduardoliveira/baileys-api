import { randomUUID } from "node:crypto";
import type { Elysia } from "elysia";

export interface CorrelationIdContext {
  correlationId: string;
}

export const CORRELATION_ID_HEADER = "x-correlation-id";

function getOrGenerateCorrelationId(headers: Headers): string {
  const existing = headers.get(CORRELATION_ID_HEADER);
  if (existing && existing.trim().length > 0) {
    return existing.trim();
  }
  return randomUUID();
}

export const correlationIdMiddleware = (app: Elysia) =>
  app
    .derive(({ request }) => {
      const correlationId = getOrGenerateCorrelationId(request.headers);
      return { correlationId };
    })
    .onAfterHandle(({ correlationId, set }) => {
      set.headers[CORRELATION_ID_HEADER] = correlationId;
    });

// biome-ignore lint/style/noDefaultExport: <explanation>
export default correlationIdMiddleware;
