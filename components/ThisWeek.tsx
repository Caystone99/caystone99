import { courses, duration, week } from "@/lib/timetable";

const day = (date: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

// The week's study as a planner: one paper page per day, in the same hand as the bench drawing. Today has a sticker,
// days already done are stamped, and each page's bar shows how long that day is next to the longest one. Each item's
// colour tab says which course it's from (the stickers above name them).
export default function ThisWeek() {
  const w = week();
  if (!w) return null;
  const first = w.days[0].date, last = w.days[4].date;
  const range = `${day(first, { day: "numeric", month: "short" })} – ${day(last, { day: "numeric", month: "short" })}`;
  const totals = w.days.map((d) => d.items.reduce((s, i) => s + i.minutes, 0));
  const longest = Math.max(...totals, 1);

  return (
    <section className="planner" aria-label={`${w.next ? "Next week" : "This week"}: ${range}`}>
      <div className="planner-head">
        <p className="planner-total"><span className="planner-hours">{duration(w.minutes)}</span><span className="planner-range">of study · {range}{w.next ? " (next week)" : ""}</span></p>
        <ul className="planner-courses" aria-label="Courses">
          {w.courses.map((c) => <li key={c} className={`planner-course tone-${courses[c].tone}`}>{courses[c].name}</li>)}
        </ul>
      </div>
      <ol className="week">
        {w.days.map((d, n) => {
          const total = totals[n];
          const today = d.date === w.today, past = d.date < w.today;
          return (
            <li key={d.date} className={`week-day${today ? " is-today" : past ? " is-past" : ""}`} aria-current={today ? "date" : undefined} style={{ "--tilt": `${[-1.2, 0.8, -0.6, 1, -0.9][n]}deg` } as React.CSSProperties}>
              <p className="week-date">
                <span className="week-num">{day(d.date, { day: "numeric" })}</span>
                <span className="week-wd">{day(d.date, { weekday: "long" })}</span>
                {total > 0 && <span className="week-total">{duration(total)}</span>}
              </p>
              {today && <span className="week-sticker">Today</span>}
              {past && <span className="week-stamp" aria-label="Done">Done ✓</span>}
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
              ) : (
                <div className="week-rest">
                  <svg viewBox="0 0 64 56" aria-hidden="true"><path d="M22 14q-5-6 0-12M32 14q-5-6 0-12" className="week-steam" /><path d="M46 26h4a8 8 0 0 1 0 16h-4" /><rect x="12" y="20" width="34" height="30" rx="5" className="week-mug" /><path d="M12 30h34" className="week-mug-band" /></svg>
                  <span>Rest day</span>
                </div>
              )}
              {total > 0 && <i className="week-bar" style={{ "--p": total / longest } as React.CSSProperties} aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
