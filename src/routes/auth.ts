
import { Elysia } from "elysia";
import { authPlugin } from "../plugins/auth.plugin";

export const testRoutes = new Elysia().use(authPlugin).get("/test", () => "Hello World");
