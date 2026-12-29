import Link from "next/link";
import NoteList from "@/components/NoteList";
import ThisWeek from "@/components/ThisWeek";
import Workshop from "@/components/Workshop";
import { cotonouClock } from "@/lib/clock";
import { elsewhere, person, work } from "@/lib/content";
import { countsByTopic, publishedNotes } from "@/lib/db";
import { getWeather } from "@/lib/weather";

// Weather (and which day of the study week it is) refreshes every 15 minutes; publishing a note refreshes the page
// straight away.
export const revalidate = 900;

// The home page is the bench, full screen. Everything else opens over it as a sheet: the bench's projects, this
// week's study, the latest notes, where I work and a hello.
export default async function Home() {
  const { lead, words } = person.line;
  const [notes, counts, weather] = await Promise.all([publishedNotes().catch(() => []), countsByTopic(), getWeather()]);

  const sheets = {
    week: { kicker: "Studying", title: "This week", body: <ThisWeek bare /> },
    notes: {
      kicker: "Writing",
      title: "Notes",
      body: (
        <>
          {notes.length ? <NoteList notes={notes.slice(0, 4)} /> : <p className="empty">The first notes are on their way: progress on the arm, the hexapod and what I&apos;m reading on reinforcement learning.</p>}
          <Link href="/notes" className="section-link ws-more">All notes<span aria-hidden="true">→</span></Link>
        </>
      ),
    },
    works: {
      kicker: "Working",
      title: "Where I work",
      body: (
        <>
          <ul className="roles-strip">
            {work.roles.map((r) => (
              <li key={r.key}>
                <a href={r.href} target="_blank" rel="noopener" className="role-card">
                  <span className="role-card-role">{r.role}</span>
                  <span className="role-card-name">{r.name}<span aria-hidden="true">↗</span></span>
                  <span className="role-card-what">{r.what}</span>
                </a>
              </li>
            ))}
          </ul>
          <Link href="/works" className="section-link ws-more">Everything I&apos;ve built<span aria-hidden="true">→</span></Link>
        </>
      ),
    },
    hello: {
      kicker: `${person.pronunciation} — ${person.motto}`,
      title: `${lead} ${words.slice(0, -1).join(", ")} and ${words.at(-1)}.`,
      body: (
        <>
          <p className="ws-sheet-text">{person.intro}</p>
          <ul className="foot-links">
            {elsewhere.map((l) => <li key={l.label}><a href={l.href} rel="me noopener" target="_blank">{l.label}<span aria-hidden="true">↗</span></a></li>)}
            <li><Link href="/works">Works</Link></li>
            <li><Link href="/notes">Notes</Link></li>
          </ul>
        </>
      ),
    },
  };

  return (
    <main>
      <h1 className="sr-only">{person.name}: {lead} {words.join(", ")}.</h1>
      <Workshop weather={weather} clock={cotonouClock()} notes={counts} sheets={sheets} name={person.name} />
    </main>
  );
}
