// Pure date/time helpers, deliberately free of any server-only imports
// (Prisma, etc.) — this is imported from both server services and client
// components (e.g. to decide whether an appointment's slot time has arrived
// yet, in the browser).

/**
 * Current calendar date + minutes-since-midnight, evaluated in the given IANA
 * timezone — NOT the server/browser's own timezone. A VPS almost always runs
 * in UTC regardless of which timezone the hospital it serves is actually in,
 * so using `new Date()`/`toLocaleTimeString()` without an explicit `timeZone`
 * silently computes "today"/"now" in the wrong place.
 */
export function nowInTimezone(timezone: string): { dateKey: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return {
    dateKey: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

/**
 * Converts a local (hospital-timezone) date + HH:MM into the real UTC instant
 * it represents. The naive approach (`new Date(date).setUTCHours(h, m)`)
 * treats the local wall-clock time as if it were already UTC — wrong for any
 * hospital not in UTC, since it silently shifts every appointment's real
 * start instant by the hospital's UTC offset (e.g. 5.5h early/late for an IST
 * hospital), throwing off both reminder scheduling and the "has this
 * appointment's time actually arrived" check. This does a standard
 * single-round-trip zoned-to-UTC conversion via Intl (no new dependency
 * needed): guess the instant assuming UTC, see what wall-clock that guess
 * reads as in the real timezone, then correct by the difference.
 */
export function zonedTimeToUtc(dateKey: string, hhmm: string, timezone: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  const [hour, minute] = hhmm.split(":").map(Number);
  const naiveUtcMs = Date.UTC(year, month - 1, day, hour, minute);

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(naiveUtcMs));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const hour24 = get("hour") === 24 ? 0 : get("hour");
  const asIfUtcMs = Date.UTC(get("year"), get("month") - 1, get("day"), hour24, get("minute"));

  return new Date(naiveUtcMs * 2 - asIfUtcMs);
}
