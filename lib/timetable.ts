import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { place } from "./content";

// What I'm studying, from the course timetable (lib/timetable.ics, exported from my course planner). Only what's
// being studied and for how long is shown: the study instructions, commands and local links in each day's
// description are for me, not for the site.

export const courses = {
  RSND: { name: "Robotics Software Engineer", tone: "go" },
  SFND: { name: "Sensor Fusion Engineer", tone: "read" },
  DRLND: { name: "Deep Reinforcement Learning", tone: "explore" },
} as const;
export type Course = keyof typeof courses;

export type Item = { course: Course | null; unit: string; detail: string; minutes: number };
export type Day = { date: string; items: Item[] };

// ICS text: folded lines joined back up, then each event's date and description.
function read(ics: string) {
  const lines = ics.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const days: Day[] = [];
  let date = "", description = "";
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") { date = ""; description = ""; }
    else if (line.startsWith("DTSTART")) date = line.slice(line.indexOf(":") + 1).replace(/(\d{4})(\d{2})(\d{2}).*/, "$1-$2-$3");
    else if (line.startsWith("DESCRIPTION:")) description = line.slice(12).replace(/\\n/g, "\n").replace(/\\([,;\\])/g, "$1");
    else if (line === "END:VEVENT" && date) days.push({ date, items: items(description) });
  }
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

// One "• COURSE · Unit: from → to (2 h 30)" line per item; the indented lines under each are instructions.
function items(description: string): Item[] {
  return description.split("\n").flatMap((line): Item[] => {
    const m = /^• (?:(RSND|SFND|DRLND) · )?(.+) \((?:(\d+) h(?: (\d+))?|(\d+) min)\)$/.exec(line.trim());
    if (!m) return [];
    const minutes = m[5] ? Number(m[5]) : Number(m[3]) * 60 + Number(m[4] ?? 0);
    const [unit, ...rest] = m[2].split(": ");
    const detail = rest.join(": ").replace(/^project work, /, "Project work, ");
    if (!m[1]) return [{ course: null, unit: unit === "Catch-up / review" ? "Catch-up and review" : unit, detail: "", minutes }];
    return [{ course: m[1] as Course, unit, detail, minutes }];
  });
}

let cache: Day[] | null = null;
const timetable = () => (cache ??= read(readFileSync(join(process.cwd(), "lib", "timetable.ics"), "utf8")));

// A date (YYYY-MM-DD) as it is in Cotonou, and dates either side of it.
const local = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: place.tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const shift = (date: string, days: number) => new Date(Date.parse(`${date}T12:00:00Z`) + days * 86400000).toISOString().slice(0, 10);

// Monday to Friday of this week, or of next week at the weekend. Null once the timetable has run out.
export function week(now = new Date()) {
  const today = local(now);
  const weekday = new Date(`${today}T12:00:00Z`).getUTCDay();
  const weekend = weekday === 0 || weekday === 6;
  const monday = shift(today, weekend ? (weekday === 6 ? 2 : 1) : 1 - weekday);
  const all = timetable();
  const days = [0, 1, 2, 3, 4].map((i) => {
    const date = shift(monday, i);
    return all.find((d) => d.date === date) ?? { date, items: [] };
  });
  if (!days.some((d) => d.items.length)) return null;
  const minutes = days.reduce((t, d) => t + d.items.reduce((s, i) => s + i.minutes, 0), 0);
  return { today, next: weekend, days, minutes, courses: [...new Set(days.flatMap((d) => d.items.map((i) => i.course)).filter((c): c is Course => !!c))] };
}

// "2 h 30", "45 min": kept on one line with non-breaking spaces.
export const duration = (minutes: number) => (minutes < 60 ? `${minutes}\u00a0min` : `${Math.floor(minutes / 60)}\u00a0h${minutes % 60 ? `\u00a0${String(minutes % 60).padStart(2, "0")}` : ""}`);
