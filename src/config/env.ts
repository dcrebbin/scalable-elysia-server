import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce
    .number()
    .int()
    .positive()
    .default(process.env.PORT ? parseInt(process.env.PORT) : 3001),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  WORKOS_API_KEY: z.string().min(1),
  WORKOS_CLIENT_ID: z.string().min(1),
  WORKOS_COOKIE_PASSWORD: z.string().min(32),
  WORKOS_SESSION_COOKIE_NAME: z.string().min(1).default("wos-session"),
  HOSTNAME: z.string().default("0.0.0.0"),
  CLIENT_API_KEY: z.string(),
});

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | null = null;

export function getEnv(): Env {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}
