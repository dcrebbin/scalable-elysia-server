import { WorkOS } from "@workos-inc/node";
import { parse as parseCookieHeader } from "cookie";

import { getEnv } from "../config/env";

export type WorkOSUser = {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
};

export type AuthenticatedWorkOSUser = WorkOSUser & {
  sessionId: string;
};

let cachedWorkOS: WorkOS | null = null;

function getWorkOS(): WorkOS {
  if (cachedWorkOS) {
    return cachedWorkOS;
  }

  const env = getEnv();
  cachedWorkOS = new WorkOS(env.WORKOS_API_KEY, {
    clientId: env.WORKOS_CLIENT_ID,
  });

  return cachedWorkOS;
}

function getSessionCookie(request: Request): string | null {
  const env = getEnv();
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) {
    return null;
  }

  const cookies = parseCookieHeader(cookieHeader);
  const session = cookies[env.WORKOS_SESSION_COOKIE_NAME];
  return typeof session === "string" && session.length > 0 ? session : null;
}

export async function authenticateRequest(
  request: Request,
): Promise<AuthenticatedWorkOSUser | null> {
  const env = getEnv();
  const sessionData = getSessionCookie(request);
  if (!sessionData) {
    return null;
  }

  const workos = getWorkOS();
  const session = await workos.userManagement.authenticateWithSessionCookie({
    sessionData,
    cookiePassword: env.WORKOS_COOKIE_PASSWORD,
  });

  if (!session.authenticated) {
    return null;
  }

  const { user, sessionId } = session;
  return {
    id: user.id,
    email: user.email ?? null,
    firstName: user.firstName ?? null,
    lastName: user.lastName ?? null,
    sessionId,
  };
}

export function formatUserName(user: WorkOSUser): string | null {
  const parts = [user.firstName, user.lastName].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : null;
}
