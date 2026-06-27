import { t } from "elysia";

export const HealthResponseSchema = t.Object({
  status: t.String(),
  service: t.String(),
  timestamp: t.String({ format: "date-time" }),
  uptimeMs: t.Number(),
});

export const PingResponseSchema = t.Object({
  ping: t.String({ enum: ["pong"] }),
  service: t.String(),
  timestamp: t.String({ format: "date-time" }),
  uptimeMs: t.Number(),
});
