import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { UnauthorizedError, ForbiddenError } from "@/lib/auth/mobile";

/** Strips the bcrypt hash before a User row ever reaches a JSON response. */
export function sanitizeUser<T extends { passwordHash?: unknown }>(user: T): Omit<T, "passwordHash"> {
  const { passwordHash: _passwordHash, ...rest } = user;
  return rest;
}

/**
 * Strips the encrypted Meta access token off a Hospital row's nested
 * `whatsappAccount` before it reaches a JSON response — the mobile app only
 * ever needs connection status/phone number, never the credential itself.
 */
export function sanitizeHospital<T extends { whatsappAccount?: { encryptedAccessToken?: unknown } | null }>(
  hospital: T,
): T {
  if (!hospital.whatsappAccount) return hospital;
  const { encryptedAccessToken: _encryptedAccessToken, ...restAccount } = hospital.whatsappAccount;
  return { ...hospital, whatsappAccount: restAccount };
}

/**
 * Turns Zod's `issues` array into one readable sentence, e.g.
 * "Email: Enter a valid email address; Password: Password is required" —
 * so a client that only reads `error` (every mobile screen, today) still
 * sees the specific field problem instead of a bare "Invalid request".
 */
function formatZodMessage(error: ZodError): string {
  return error.issues
    .map((issue) => {
      const field = issue.path.join(".");
      return field ? `${field}: ${issue.message}` : issue.message;
    })
    .join("; ");
}

export function errorResponse(error: unknown): NextResponse {
  if (error instanceof UnauthorizedError) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
  if (error instanceof ForbiddenError) {
    return NextResponse.json({ error: error.message }, { status: 403 });
  }
  if (error instanceof ZodError) {
    return NextResponse.json({ error: formatZodMessage(error), issues: error.issues }, { status: 400 });
  }
  if (error instanceof Error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
}
