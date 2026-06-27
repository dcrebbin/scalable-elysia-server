import { Elysia } from "elysia";
import { logInfo } from "../lib/logger";
import { HealthResponseSchema, PingResponseSchema } from "../types/health.types";
import { getUptimeMs } from "../plugins/logger.plugin";

export const healthRoutes = new Elysia({ name: "health-routes" })
  .get(
    "/health",
    () => {
      logInfo("Health check");
      return {
        status: "ok",
        service: "scalable-server",
        timestamp: new Date().toISOString(),
        uptimeMs: getUptimeMs(),
      };
    },
    {
      detail: {
        tags: ["Health"],
        summary: "Get service health",
      },
      response: {
        200: HealthResponseSchema,
      },
    },
  )
  .get(
    "/health/ping",
    () => {
      logInfo("Ping received");
      return {
        ping: "pong",
        service: "scalable-server",
        timestamp: new Date().toISOString(),
        uptimeMs: getUptimeMs(),
      };
    },
    {
      detail: {
        tags: ["Health"],
        summary: "Ping the service",
      },
      response: {
        200: PingResponseSchema,
      },
    },
  );
