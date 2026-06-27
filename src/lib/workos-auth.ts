import { createRemoteJWKSet } from "jose";

export function getWorkOSClientId(): string {
  const clientId = process.env.WORKOS_CLIENT_ID;
  if (!clientId) {
    throw new Response(
      JSON.stringify({ message: "Missing WORKOS_CLIENT_ID" }),
      { status: 500 },
    );
  }
  return clientId;
}

export function getWorkOSIssuer(clientId: string): string {
  return (
    process.env.WORKOS_ISSUER ??
    `https://api.workos.com/user_management/${clientId}`
  );
}

export function getWorkOSJwks() {
  const clientId = getWorkOSClientId();
  return createRemoteJWKSet(
    new URL(`https://api.workos.com/sso/jwks/${clientId}`),
  );
}
