export { cn } from "cn";

// Bridges react-hook-form's validated object back into the FormData shape
// every existing Server Action already expects (`Object.fromEntries(formData)`
// + zod `safeParse`) — react-hook-form drives client-side UX only, the
// Server Action stays the single source of truth for the actual mutation.
export function objectToFormData(values: Record<string, unknown>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === null) continue;
    formData.append(key, String(value));
  }
  return formData;
}
