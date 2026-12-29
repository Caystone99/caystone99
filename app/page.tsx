import Link from "next/link";
import NoteList from "@/components/NoteList";
import Shell from "@/components/Shell";
import ThisWeek from "@/components/ThisWeek";
import Workshop from "@/components/Workshop";
import { cotonouClock } from "@/lib/clock";
import { person, work } from "@/lib/content";
import { countsByTopic, publishedNotes } from "@/lib/db";
import { getWeather } from "@/lib/weather";

// Weather (and which day of the study week it is) refreshes every 15 minutes; publishing a note refreshes the page
// straight away.
export const revalidate = 900;

export default async function Home() {
  const { lead, words } = person.line;
  const [notes, counts, weather] = await Promise.all([publishedNotes().catch(() => []), countsByTopic(), getWeather()]);

  return (
    <Shell>
      <section className="hero">
        <p className="motto">
          <span className="ipa">{person.pronunciation}</span>
          <span className="motto-dash" aria-hidden="true">—</span>
          <em title={person.mottoMeaning}>{person.motto}</em>
        </p>
        <h1 className="headline">
          {lead}{" "}
          {words.map((w, i) => (
            <span key={w}>
              <em>{w}</em>
              {i < words.length - 2 ? ", " : i === words.length - 2 ? " and " : "."}
            </span>
          ))}
        </h1>
        <p className="intro">This is my bench in Cotonou. Everything on it is something I&apos;m building, reading or running: hover over anything to see what it is, click to open it.</p>
      </section>

      <Workshop weather={weather} clock={cotonouClock()} notes={counts} />

      <ThisWeek />

      <section className="section" aria-labelledby="notes">
        <div className="section-head">
          <h2 id="notes" className="h2">Notes</h2>
          <Link href="/notes" className="section-link">All notes<span aria-hidden="true">→</span></Link>
        </div>
        {notes.length ? <NoteList notes={notes.slice(0, 3)} /> : <p className="empty">The first notes are on their way: progress on the arm, the hexapod and what I&apos;m reading on reinforcement learning.</p>}
      </section>

      <section className="section" aria-labelledby="work">
        <div className="section-head">
          <h2 id="work" className="h2">Where I work</h2>
          <Link href="/works" className="section-link">Everything I&apos;ve built<span aria-hidden="true">→</span></Link>
        </div>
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
      </section>
    </Shell>
  );
}
