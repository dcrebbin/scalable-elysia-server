import { Elysia } from "elysia";
import { workosAuthGuard } from "../lib/guards";

export const authPlugin = new Elysia({ name: "auth" }).derive(
  { as: "scoped" },
  async ({ request }) => {
    const result = await workosAuthGuard(request);
    if (result instanceof Response) throw result;
    return { user: result };
  },
);