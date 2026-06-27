import { jwtVerify } from "jose";
import { WorkOSAuth } from "../types/workos.types";
import { SERVER_MESSAGES } from "./messages";
import { getWorkOSClientId, getWorkOSIssuer, getWorkOSJwks } from "./workos-auth";
import { logError } from "./logger";

export async function mobileApiGuard(req: Request): Promise<void> {
  if (req.method === "OPTIONS") return;
  const apiKey = req.headers.get("x-api-key");
  if (!apiKey || apiKey !== process.env.MOBILE_API_KEY) {
    console.error(SERVER_MESSAGES.Unauthorized);
    throw new Response(SERVER_MESSAGES.Unauthorized, { status: 401 });
  }
}

export async function adminApiGuard(req: Request): Promise<void> {
  if (req.method === "OPTIONS") return;
  const apiKey = req.headers.get("x-admin-api-key");
  if (!apiKey || apiKey !== process.env.ADMIN_API_KEY) {
    console.error(SERVER_MESSAGES.Unauthorized);
    throw new Response(SERVER_MESSAGES.Unauthorized, { status: 401 });
  }
}

export async function workosAuthGuard(
  request: Request,
): Promise<Response | WorkOSAuth> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  const accessToken =
    request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") ?? "";

  if (!accessToken) {
    return new Response(
      JSON.stringify({
        message: SERVER_MESSAGES.Unauthorized,
        code: "sign_in_required",
      }),
      { status: 401 },
    );
  }

  try {
    const clientId = getWorkOSClientId();
    const { payload } = await jwtVerify(accessToken, getWorkOSJwks(), {
      issuer: getWorkOSIssuer(clientId),
      clockTolerance: 30,
    });

    const userId = typeof payload.sub === "string" ? payload.sub : null;
    if (!userId) {
      return new Response(
        JSON.stringify({
          message: SERVER_MESSAGES.TokenVerificationFailed,
          code: "token_verification_failed",
        }),
        { status: 401 },
      );
    }

    if (
      typeof payload.client_id === "string" &&
      payload.client_id !== clientId
    ) {
      return new Response(
        JSON.stringify({
          message: SERVER_MESSAGES.TokenVerificationFailed,
          code: "token_verification_failed",
        }),
        { status: 401 },
      );
    }

    const auth: WorkOSAuth = { userId, accessToken };
    if (typeof payload.org_id === "string") {
      auth.organizationId = payload.org_id;
    }
    return auth;
  } catch (error) {
    logError("WorkOS token verification failed:", error);
    return new Response(
      JSON.stringify({
        message: SERVER_MESSAGES.TokenVerificationFailed,
        code: "token_verification_failed",
      }),
      { status: 401 },
    );
  }
}