import { Elysia } from "elysia";
import { workosAuthGuard } from "../lib/guards";

export const adminApiGuard = new Elysia({
  name: "adminApiGuard",
}).onBeforeHandle(async ({ request }) => {
  const adminApiKey = request.headers.get("x-admin-api-key") ?? "";
  if (adminApiKey !== process.env.ADMIN_API_KEY) {
    throw new Response(JSON.stringify({ error: "Invalid admin API key" }), {
      status: 401,
    });
  }
});

export const clientApiKeyGuard = new Elysia({
  name: "clientApiKeyGuard",
}).onBeforeHandle(async ({ request }) => {
  const clientApiKey = request.headers.get("x-client-api-key") ?? "";
  if (clientApiKey !== process.env.CLIENT_API_KEY) {
    throw new Response(JSON.stringify({ error: "Invalid client API key" }), {
      status: 401,
    });
  }
});
