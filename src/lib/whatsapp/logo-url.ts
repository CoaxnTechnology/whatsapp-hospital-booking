/** Hospital.logoUrl is stored as a relative path (served by our own route
 *  handler). Meta's WhatsApp image message API fetches the `link` itself,
 *  so it needs a fully-qualified, publicly reachable URL. */
export function toAbsoluteLogoUrl(logoUrl: string | null | undefined): string | null {
  if (!logoUrl) return null;
  const base = process.env.NEXTAUTH_URL;
  if (!base) return null;
  return new URL(logoUrl, base).toString();
}
