import { Elysia, env } from "elysia";
import { openApiDocumentation } from "./openapi";
import { swagger } from "@elysiajs/swagger";
import { requestLogger } from "./plugins/logger.plugin";
import cors from "@elysiajs/cors";
import { testRoutes } from "./routes/test";
import { healthRoutes } from "./routes/health";
import { uploadRoutes } from "./routes/upload";

const app = new Elysia({ prefix: "/api/v1" })
  .use(requestLogger)
  .use(
    swagger({
      path: "/openapi",
      specPath: "/openapi/json",
      documentation: openApiDocumentation,
    }),
  )
  .use(
    cors({
      origin: env.FRONTEND_ORIGIN,
      credentials: true,
      methods: ["GET", "PUT", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  )
  .get("/", () => "Hello Elysia")
  .use(healthRoutes)
  .use(uploadRoutes)
  .use(testRoutes)
  .listen(env.PORT ?? 3001);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
