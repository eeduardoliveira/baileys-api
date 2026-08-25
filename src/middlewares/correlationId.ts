import { randomUUID } from "node:crypto";
import logger from "@/lib/logger";
import type { Elysia } from "elysia";

export interface CorrelationIdContext {
  correlationId: string;
  correlationLogger: typeof logger;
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
  app.derive(({ request, set }) => {
    const correlationId = getOrGenerateCorrelationId(request.headers);
    set.headers[CORRELATION_ID_HEADER] = correlationId;
    
    // Create a child logger with correlation-id baked in
    const correlationLogger = logger.child({ correlationId });
    
    return { correlationId, correlationLogger };
  });

// biome-ignore lint/style/noDefaultExport: <explanation>
export default correlationIdMiddleware;
