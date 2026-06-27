import { Elysia } from "elysia";

import { logError, logInfo, logWarn } from "../lib/logger";

const startedAt = Date.now();

function formatPath(request: Request): string {
  return new URL(request.url).pathname;
}

function formatContentLength(request: Request): string | null {
  const length = request.headers.get("content-length");
  return length ? `${length} bytes` : null;
}

function getRequestDetails(request: Request): Record<string, string> | undefined {
  const contentLength = formatContentLength(request);
  const origin = request.headers.get("origin");
  const userAgent = request.headers.get("user-agent");
  const details = {
    ...(origin ? { origin } : {}),
    ...(contentLength ? { contentLength } : {}),
    ...(userAgent ? { userAgent } : {}),
  };

  return Object.keys(details).length > 0 ? details : undefined;
}

export const requestLogger = new Elysia({ name: "request-logger" })
  .derive(({ request }) => {
    const path = formatPath(request);

    logInfo(`--> ${request.method} ${path}`, getRequestDetails(request));

    return {
      requestStartedAt: Date.now(),
      requestPath: path,
    };
  })
  .onAfterHandle(({ request, set, requestStartedAt, requestPath }) => {
    const durationMs = Date.now() - requestStartedAt;
    const status = set.status ?? 200;

    if (typeof status === "number" && status >= 500) {
      logError(`<-- ${request.method} ${requestPath} ${status} (${durationMs}ms)`);
      return;
    }

    if (typeof status === "number" && status >= 400) {
      logWarn(`<-- ${request.method} ${requestPath} ${status} (${durationMs}ms)`);
      return;
    }

    logInfo(`<-- ${request.method} ${requestPath} ${status} (${durationMs}ms)`);
  })
  .onError(({ request, error, requestStartedAt, requestPath }) => {
    const durationMs =
      typeof requestStartedAt === "number"
        ? ` (${Date.now() - requestStartedAt}ms)`
        : "";

    logError(
      `!! ${request.method} ${requestPath ?? formatPath(request)}${durationMs}`,
      error,
    );
  })
  .as("global");

export function getUptimeMs(): number {
  return Date.now() - startedAt;
}
