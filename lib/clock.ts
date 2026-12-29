import { place } from "./content";

// The time in Cotonou, as the workshop drawing needs it: the hour (for the light in the window) and the date (for the
// calendar on the wall). Used on the server for the first paint and in the browser after that.
export type Clock = { hour: number; day: string; month: string; weekday: string };

export function cotonouClock(at = new Date()): Clock {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: place.tz, hour: "numeric", minute: "numeric", hourCycle: "h23", day: "numeric", month: "short", weekday: "long" }).formatToParts(at);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { hour: Number(get("hour")) + Number(get("minute")) / 60, day: get("day"), month: get("month").toUpperCase(), weekday: get("weekday") };
}
