import { courses, duration, week } from "@/lib/timetable";

const day = (date: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

// The week's study, day by day, from the course timetable. Today is marked; days already done are quieter. Each
// item's colour says which course it's from (the legend above names them).
export default function ThisWeek({ bare }: { bare?: boolean } = {}) {
  const w = week();
  if (!w) return null;
  const first = w.days[0].date, last = w.days[4].date;
  const range = `${day(first, { day: "numeric", ...(first.slice(5, 7) !== last.slice(5, 7) ? { month: "long" } : {}) })}–${day(last, { day: "numeric", month: "long" })}`;

  return (
    <section className={bare ? "week-bare" : "section"} aria-labelledby={bare ? undefined : "this-week"}>
      <div className="section-head">
        {!bare && <h2 id="this-week" className="h2">{w.next ? "Next week" : "This week"}</h2>}
        <p className="section-note">What I&apos;m studying, day by day: {range}, {duration(w.minutes)} in all.</p>
      </div>
      <ul className="week-courses" aria-label="Courses">
        {w.courses.map((c) => <li key={c} className={`week-course tone-${courses[c].tone}`}>{courses[c].name}</li>)}
      </ul>
      <ol className="week">
        {w.days.map((d) => {
          const total = d.items.reduce((s, i) => s + i.minutes, 0);
          const when = d.date === w.today ? " is-today" : d.date < w.today ? " is-past" : "";
          return (
            <li key={d.date} className={`week-day${when}`} aria-current={d.date === w.today ? "date" : undefined}>
              <p className="week-date">
                <span>{day(d.date, { weekday: "short" })} {day(d.date, { day: "numeric" })}</span>
                {d.date === w.today && <span className="week-today">Today</span>}
                {total > 0 && <span className="week-total">{duration(total)}</span>}
              </p>
              {d.items.length ? (
                <ul className="week-items">
                  {d.items.map((it, i) => (
                    <li key={i} className={`week-item${it.course ? ` tone-${courses[it.course].tone}` : " is-review"}`} title={it.course ? courses[it.course].name : undefined}>
                      <span className="week-unit">{it.unit}</span>
                      {it.detail && <span className="week-detail">{it.detail}</span>}
                      <span className="week-time">{duration(it.minutes)}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="week-rest">Rest</p>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
