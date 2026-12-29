"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { bench, work } from "@/lib/content";
import { cotonouClock, type Clock } from "@/lib/clock";
import type { Weather } from "@/lib/weather";
import Stations from "./Stations";
import ThemeSwitch, { flipTheme } from "./ThemeSwitch";

// The home page: my bench, drawn. Each thing on it is something I'm building, reading or running; hover
// to see what it is, click to open it. The window shows the sky where I am as it is now (time of day and weather), and the
// light/dark switch turns the room lights off and the desk lamp on.

type Time = "dawn" | "day" | "dusk" | "night";

const timeOf = (h: number): Time => (h >= 5.5 && h < 7 ? "dawn" : h >= 7 && h < 17.5 ? "day" : h >= 17.5 && h < 19 ? "dusk" : "night");

type Spot = { label: string; sub: string; tag: [number, number]; below?: boolean };
const entry = (key: string) => bench.find((e) => e.key === key)!;
const benchSpot = (key: string, tag: [number, number]): Spot => ({ label: entry(key).title, sub: entry(key).status, tag });

// Where each thing's label points, in scene coordinates.
const SPOTS: Record<string, Spot> = {
  khrona: { ...benchSpot("khrona", [1010, 214]), below: true },
  murales: { ...benchSpot("murales", [760, 332]), below: true },
  notchkit: benchSpot("notchkit", [750, 414]),
  atelier: benchSpot("atelier", [498, 428]),
  arm: benchSpot("arm", [250, 448]),
  hexapod: benchSpot("hexapod", [1210, 544]),
  "two-wheeler": benchSpot("two-wheeler", [1360, 474]),
  autonomy: benchSpot("autonomy", [388, 808]),
  regen: benchSpot("regen", [538, 830]),
  swarm: benchSpot("swarm", [1066, 252]),
  rl: benchSpot("rl", [1002, 228]),
  materials: benchSpot("materials", [942, 224]),
  notes: { label: "Notes", sub: "what I write down", tag: [1018, 520] },
  week: { label: "This week", sub: "what I'm studying", tag: [545, 294], below: true },
  lamp: { label: "The lamp", sub: "click to switch it", tag: [1430, 398] },
  hello: { label: "Ad astra", sub: "per alas porci", tag: [1436, 346], below: true },
  ...Object.fromEntries(work.roles.map((r, i) => [`role-${r.key}`, { label: r.name, sub: `${work.built.filter((b) => b.for === r.key).length} built`, tag: [[1266, 196], [1430, 192], [1272, 320]][i] as [number, number], below: true }])),
  works: { label: "Works", sub: "roles & products", tag: [1340, 64] },
};

const short = (role: string) => role.replace("Technical Product Manager", "Technical PM").replace(/independent contractor/i, "Contractor");

type Ctx = { hover: string | null; open: string | null; act: (k: string) => void; setHover: (f: (h: string | null) => string | null) => void };
const Scene = createContext<Ctx>({ hover: null, open: null, act: () => {}, setHover: () => {} });

// One clickable thing in the scene. Its label is drawn in a layer above everything (see the end of the SVG), so a
// thing on the wall isn't hidden behind the desk when its label shows.
function Obj({ k, children }: { k: string; children: ReactNode }) {
  const { hover, open, act, setHover } = useContext(Scene);
  return (
    <g
      className={`ws-obj${hover === k ? " is-hover" : ""}${open === k ? " is-open" : ""}`}
      role="button" tabIndex={0} aria-label={`${SPOTS[k].label}: ${SPOTS[k].sub}`}
      onClick={() => act(k)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(k); } }}
      onMouseEnter={() => setHover(() => k)} onMouseLeave={() => setHover((h) => (h === k ? null : h))}
      onFocus={() => setHover(() => k)} onBlur={() => setHover((h) => (h === k ? null : h))}
    >
      <g className="ws-lift">{children}</g>
    </g>
  );
}

export type Sheets = Record<string, { title: string; kicker: string; body: ReactNode }>;

const NAV = [["week", "This week"], ["notes", "Notes"], ["works", "Works"], ["hello", "Hello"]] as const;

export default function Workshop({ weather, clock: first, notes, sheets, name }: { weather: Weather; clock: Clock; notes: Record<string, number>; sheets: Sheets; name: string }) {
  const [clock, setClock] = useState(first);
  const [hover, setHover] = useState<string | null>(null);
  const [sheet, setSheet] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tick = () => setClock(cotonouClock());
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, []);

  // On a narrow screen the room is wider than the screen: start in the middle, at the laptop.
  useEffect(() => {
    const el = stage.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(() => { setSheet(null); setClosing(false); }, 260);
  }, []);

  useEffect(() => {
    if (!sheet) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [sheet, close]);

  const act = useCallback((key: string) => { if (key === "lamp") return flipTheme(); setClosing(false); setSheet(key); }, []);

  const time = timeOf(clock.hour);
  const sky = weather?.sky ?? "clear";
  const cloudy = sky === "partly" || sky === "overcast" || sky === "rain" || sky === "storm";
  const wet = sky === "rain" || sky === "storm";

  const tag = hover ? SPOTS[hover] : null;
  const tagW = tag ? Math.max(tag.label.length * 12.5, tag.sub.length * 8.4) + 40 : 0;
  const open = sheet ? bench.find((e) => e.key === sheet) ?? null : null;
  const role = sheet?.startsWith("role-") ? work.roles.find((r) => `role-${r.key}` === sheet) ?? null : null;
  const page = sheet && !open && !role ? sheets[sheet] : null;

  return (
    <Scene.Provider value={{ hover, open: sheet, act, setHover }}>
    <div className={`ws${sheet ? " has-sheet" : ""}`} data-time={time} data-sky={sky}>
      <nav className="ws-nav" aria-label="Site">
        <button className="ws-nav-name" onClick={() => act("hello")}>{name}</button>
        <div className="ws-nav-links">
          {NAV.map(([k, label]) => (
            <button key={k} className={sheet === k ? "is-on" : undefined} onClick={() => (sheet === k ? close() : act(k))}>{label}</button>
          ))}
        </div>
        <div className="ws-nav-end">
          <Stations weather={weather} />
          <ThemeSwitch />
        </div>
      </nav>

      <div className="ws-stage" ref={stage}>
        <svg viewBox="0 -90 1600 1050" preserveAspectRatio="xMidYMid slice" className="ws-svg" role="group" aria-label="My bench. Hover or tab through the things on it.">
          <defs>
            <linearGradient id="ws-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--sky-a)" }} />
              <stop offset="1" style={{ stopColor: "var(--sky-b)" }} />
            </linearGradient>
            <linearGradient id="ws-screen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: "var(--ws-screen-a)" }} />
              <stop offset="1" style={{ stopColor: "var(--ws-screen-b)" }} />
            </linearGradient>
            <pattern id="ws-paper" width="56" height="56" patternUnits="userSpaceOnUse">
              <path d="M28 16l5 12-5 12-5-12z" className="f-wall2" stroke="none" />
              <circle cx="0" cy="0" r="3" className="f-wall2" stroke="none" />
              <circle cx="56" cy="0" r="3" className="f-wall2" stroke="none" />
              <circle cx="0" cy="56" r="3" className="f-wall2" stroke="none" />
              <circle cx="56" cy="56" r="3" className="f-wall2" stroke="none" />
            </pattern>
            <pattern id="ws-cork" width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="5" cy="6" r="1.6" className="f-cork2" stroke="none" />
              <circle cx="15" cy="15" r="1.2" className="f-cork2" stroke="none" />
              <circle cx="17" cy="4" r="0.9" className="f-cork2" stroke="none" />
            </pattern>
            <clipPath id="ws-glass"><rect x="92" y="72" width="316" height="286" /></clipPath>
            <clipPath id="ws-art"><rect x="692" y="116" width="136" height="152" /></clipPath>
            <clipPath id="ws-photo"><rect x="1384" y="220" width="104" height="88" /></clipPath>
          </defs>

          <g stroke="var(--ws-ink)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
            {/* The room. */}
            <rect x="-200" y="-300" width="2000" height="1000" className="f-wall" stroke="none" />
            <rect x="-200" y="-300" width="2000" height="1000" fill="url(#ws-paper)" stroke="none" />
            <rect x="-200" y="700" width="2000" height="400" className="f-floor" stroke="none" />
            <path d="M0 772H1600M0 852H1600M0 932H1600M210 700v72M760 772v80M1130 700v72M420 852v80M1340 852v80" className="ws-thin" fill="none" />
            <rect x="-10" y="688" width="1620" height="16" className="f-wood2" />

            {/* The window: the real sky, now. */}
            <g aria-hidden="true">
              <rect x="70" y="50" width="360" height="330" rx="10" className="f-wood2" />
              <g clipPath="url(#ws-glass)">
                <rect x="92" y="72" width="316" height="286" fill="url(#ws-sky)" stroke="none" />
                {time === "night" ? (
                  <g className="ws-night">
                    <path d="M330 104a26 26 0 1 0 22 40 21 21 0 0 1-22-40z" className="f-cream" />
                    {[[140, 100], [200, 130], [260, 92], [380, 190], [170, 180]].map(([x, y], i) => (
                      <path key={i} d={`M${x} ${y - 7}v14M${x - 7} ${y}h14`} className="ws-star" style={{ animationDelay: `${i * 0.6}s` }} strokeWidth="3" />
                    ))}
                  </g>
                ) : (
                  <circle cx={time === "day" ? 330 : 300} cy={time === "day" ? 128 : 250} r="30" className="f-sun ws-sun" />
                )}
                {cloudy && (
                  <g className={sky === "partly" ? "" : "ws-grey"}>
                    <path className="ws-cloud f-cloud" d="M120 170h96a24 24 0 0 0 0-48 34 34 0 0 0-64-8 26 26 0 0 0-32 56z" />
                    <path className="ws-cloud ws-cloud-2 f-cloud" d="M260 120h86a20 20 0 0 0 0-40 30 30 0 0 0-56-6 22 22 0 0 0-30 46z" />
                  </g>
                )}
                {wet && [118, 160, 202, 244, 286, 328, 370].map((x, i) => (
                  <path key={x} d={`M${x} 190l-8 22`} className="ws-rain" strokeWidth="3" style={{ animationDelay: `${(i % 3) * 0.3}s` }} />
                ))}
                {sky === "storm" && <path d="M300 150l-18 36h16l-12 30 32-42h-17l13-24z" className="f-sun ws-bolt" strokeWidth="3" />}
                {sky === "fog" && <path d="M92 250h316M92 280h316" className="ws-fog" strokeWidth="10" />}
                {/* Rooftops and a palm. */}
                <path d="M92 300h40v-26h46v18h34v-34l26-18 26 18v40h38v-22h52v24h46v58H92z" className="f-city" />
                <path d="M150 274h12M196 292v-10M250 262h14M330 284h12" className="ws-thin" />
                <path d="M362 358c-4-40 0-74 12-104" fill="none" strokeWidth="7" />
                <path d="M374 254c-18-18-44-16-56-4 18-2 34 4 56 4zm0 0c-4-24 10-40 30-44-8 14-14 28-30 44zm0 0c20-12 34-10 44 2-16-2-28-2-44-2zm0 0c-22 0-38 14-40 30 12-14 26-22 40-30z" className="f-palm" strokeWidth="3" />
              </g>
              <rect x="92" y="72" width="316" height="286" fill="none" />
              <rect x="246" y="72" width="8" height="286" className="f-wood2" strokeWidth="3" />
              <rect x="92" y="211" width="316" height="8" className="f-wood2" strokeWidth="3" />
              <rect x="56" y="374" width="388" height="20" rx="4" className="f-wood" />
              {/* A cactus on the sill. */}
              <rect x="386" y="306" width="18" height="44" rx="9" className="f-teal" />
              <path d="M404 330h8a6 6 0 0 0 6-6v-10" fill="none" strokeWidth="7" />
              <path d="M404 330h8a6 6 0 0 0 6-6v-10" fill="none" className="ws-teal-line" strokeWidth="3" />
              <path d="M374 348h44l-5 26h-34z" className="f-coral" />
            </g>

            {/* The wall calendar: this week. */}
            <Obj k="week">
              <path d="M545 74L500 100M545 74L590 100" fill="none" strokeWidth="3" />
              <circle cx="545" cy="74" r="5" className="f-ink" />
              <rect x="470" y="96" width="150" height="196" rx="8" className="f-cream" />
              <path d="M470 104a8 8 0 0 1 8-8h134a8 8 0 0 1 8 8v40H470z" className="f-coral" />
              <circle cx="505" cy="104" r="5" className="f-cream" strokeWidth="3" />
              <circle cx="585" cy="104" r="5" className="f-cream" strokeWidth="3" />
              <text x="545" y="134" className="ws-type ws-month" textAnchor="middle" suppressHydrationWarning>{clock.month}</text>
              <text x="545" y="234" className="ws-type ws-day" textAnchor="middle" suppressHydrationWarning>{clock.day}</text>
              <text x="545" y="272" className="ws-mono" textAnchor="middle" suppressHydrationWarning>{clock.weekday.toUpperCase()}</text>
            </Obj>

            {/* Murales: a painting, hung. */}
            <Obj k="murales">
              <rect x="728" y="62" width="64" height="12" rx="6" className="f-metal" strokeWidth="3" />
              <path d="M760 74v10" strokeWidth="3" />
              <path d="M724 76L700 112L820 112L796 76z" className="ws-beam" stroke="none" />
              <rect x="660" y="84" width="200" height="216" rx="4" className="f-mustard" />
              <rect x="680" y="104" width="160" height="176" className="f-cream" strokeWidth="3" />
              <g clipPath="url(#ws-art)">
                <rect x="692" y="116" width="136" height="152" className="f-artsky" stroke="none" />
                <circle cx="792" cy="160" r="22" className="f-coral" strokeWidth="3" />
                <path d="M692 236q40-44 80-12t56-10v54H692z" className="f-teal" strokeWidth="3" />
                <path d="M692 256q50-26 136-8v20H692z" className="f-teal2" strokeWidth="3" />
              </g>
              <rect x="692" y="116" width="136" height="152" fill="none" strokeWidth="3" />
              <rect x="734" y="312" width="52" height="16" rx="3" className="f-cream" strokeWidth="3" />
            </Obj>

            {/* KhronaHQ: the sign on the wall. */}
            <Obj k="khrona">
              <rect x="920" y="100" width="180" height="112" rx="14" className="f-wood2" />
              <rect x="932" y="112" width="156" height="88" rx="8" className="f-ink" />
              <text x="1010" y="158" className="ws-type ws-sign" textAnchor="middle">KHRONA</text>
              <text x="1010" y="183" className="ws-mono ws-sign-sub" textAnchor="middle">HQ</text>
              {[[928, 108], [1092, 108], [928, 204], [1092, 204]].map(([x, y]) => <circle key={x + "" + y} cx={x} cy={y} r="3" className="f-metal" strokeWidth="2" />)}
            </Obj>

            {/* The shelf: books, the swarm in a jar. */}
            <rect x="896" y="330" width="232" height="16" rx="3" className="f-wood" />
            <path d="M920 346v30l28-30zM1104 346v30l-28-30z" className="f-wood2" strokeWidth="3" />
            <Obj k="materials">
              <rect x="904" y="228" width="26" height="102" rx="3" className="f-teal" />
              <rect x="930" y="244" width="22" height="86" rx="3" className="f-coral" />
              <rect x="952" y="236" width="28" height="94" rx="3" className="f-mustard" />
              <path d="M904 246h26M904 312h26M930 260h22M952 252h28M952 312h28" className="ws-thin2" />
            </Obj>
            <Obj k="rl">
              <g transform="rotate(-9 990 330)">
                <rect x="986" y="234" width="30" height="96" rx="3" className="f-blue" />
                <path d="M1009 274a8 8 0 1 1-4-7M1006 262l0 6 6-1" fill="none" strokeWidth="3" className="ws-cream-line" />
              </g>
            </Obj>
            <Obj k="swarm">
              <rect x="1030" y="252" width="72" height="16" rx="4" className="f-coral" />
              <rect x="1034" y="266" width="64" height="64" rx="14" className="f-glass" />
              {[[1048, 290], [1060, 306], [1076, 284], [1084, 312], [1066, 294], [1052, 316], [1086, 296]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="4" className={`ws-bug ws-bug-${i % 3}`} style={{ animationDelay: `${-i * 0.7}s` }} stroke="none" />
              ))}
              <path d="M1044 278q-4 10 0 22" fill="none" className="ws-shine" strokeWidth="3" />
            </Obj>

            {/* The pinboard: where I work. */}
            <g>
              <rect x="1150" y="60" width="380" height="300" rx="8" className="f-wood2" />
              <rect x="1166" y="76" width="348" height="268" rx="4" className="f-cork" />
              <rect x="1166" y="76" width="348" height="268" rx="4" fill="url(#ws-cork)" stroke="none" />
              {work.roles.map((r, i) => {
                const [x, y, a] = [[1186, 98, -4], [1350, 94, 3], [1192, 222, 2]][i] ?? [1186, 98, 0];
                return (
                  <Obj key={r.key} k={`role-${r.key}`}><g transform={`rotate(${a} ${x + 80} ${y + 46})`}>
                    <rect x={x} y={y} width="160" height="92" rx="4" className="f-cream" strokeWidth="3" />
                    <text x={x + 14} y={y + 40} className="ws-type ws-card" style={{ fontSize: r.name.length > 10 ? 15 : 19 }}>{r.name}</text>
                    <text x={x + 14} y={y + 66} className="ws-mono ws-card-sub">{short(r.role).toUpperCase()}</text>
                    <circle cx={x + 80} cy={y + 8} r="7" className="f-coral" strokeWidth="3" />
                  </g></Obj>
                );
              })}
              {/* Ad astra per alas porci: a pig with wings, on its way to the stars. */}
              <Obj k="hello"><g transform="rotate(-5 1436 266)">
                <rect x="1374" y="210" width="124" height="134" rx="3" className="f-cream" strokeWidth="3" />
                <g clipPath="url(#ws-photo)">
                  <rect x="1384" y="220" width="104" height="88" className="f-photo" stroke="none" />
                  <path d="M1400 236v8M1396 240h8M1470 230v6M1467 233h6M1478 262v6M1475 265h6" className="ws-cream-line" strokeWidth="2.5" />
                  <g className="ws-pig">
                    <path d="M1428 262q-6-20 10-22 4 12-10 22z" className="f-cream" strokeWidth="2.5" />
                    <ellipse cx="1436" cy="276" rx="24" ry="16" className="f-pink" strokeWidth="3" />
                    <path d="M1416 266l-4-9 9 4z" className="f-pink" strokeWidth="2.5" />
                    <rect x="1454" y="270" width="10" height="11" rx="4" className="f-pink" strokeWidth="2.5" />
                    <circle cx="1446" cy="272" r="2" className="f-ink" stroke="none" />
                    <path d="M1442 258q4-22 22-18-4 16-22 18z" className="f-cream" strokeWidth="2.5" />
                    <path d="M1424 290v6M1446 290v6" strokeWidth="3" />
                  </g>
                </g>
                <rect x="1384" y="220" width="104" height="88" fill="none" strokeWidth="2.5" />
                <text x="1436" y="332" className="ws-hand" textAnchor="middle">ad astra</text>
              </g>
              <circle cx="1436" cy="214" r="7" className="f-mustard" strokeWidth="3" /></Obj>
            </g>

            {/* The desk. */}
            <rect x="30" y="640" width="1540" height="30" rx="6" className="f-wood" />
            <rect x="44" y="670" width="1512" height="20" className="f-wood2" />
            <rect x="80" y="690" width="40" height="250" className="f-wood2" />
            <rect x="1250" y="690" width="250" height="180" className="f-wood" />
            <rect x="1266" y="706" width="218" height="66" rx="4" className="f-wood" strokeWidth="3" />
            <rect x="1266" y="788" width="218" height="66" rx="4" className="f-wood" strokeWidth="3" />
            <path d="M1352 739h46M1352 821h46" strokeWidth="7" />
            <rect x="1258" y="870" width="20" height="70" className="f-wood2" />
            <rect x="1472" y="870" width="20" height="70" className="f-wood2" />

            {/* The lamp's light, at night. */}
            <path d="M1396 446L1432 452L1474 640H1290z" className="ws-cone" stroke="none" />

            {/* Robot arm, clamped to the desk. */}
            <Obj k="arm">
              <rect x="120" y="606" width="120" height="34" rx="6" className="f-metal" />
              <rect x="150" y="584" width="60" height="26" rx="8" className="f-bezel" />
              <g className="ws-m ws-shoulder">
                <rect x="166" y="452" width="28" height="142" rx="14" className="f-coral" transform="rotate(28 180 580)" />
                <circle cx="180" cy="580" r="17" className="f-metal" />
                <circle cx="180" cy="580" r="5" className="f-ink" stroke="none" />
                <g className="ws-m ws-elbow">
                  <rect x="227" y="451" width="146" height="28" rx="14" className="f-coral" transform="rotate(10 241 465)" />
                  <circle cx="241" cy="465" r="15" className="f-metal" />
                  <circle cx="241" cy="465" r="4" className="f-ink" stroke="none" />
                  <circle cx="357" cy="486" r="12" className="f-metal" />
                  <g className="ws-m ws-grip">
                    <path d="M349 494l-6 34M365 494l6 34" strokeWidth="9" />
                    <path d="M349 494l-6 34M365 494l6 34" className="ws-metal-line" strokeWidth="4" />
                  </g>
                </g>
              </g>
            </Obj>

            {/* Atelier: an easel with a 3D shape on the canvas. */}
            <Obj k="atelier">
              <path d="M490 434L502 640" strokeWidth="5" />
              <path d="M484 418h12l-44 222h-16zM484 418h12l60 222h-16z" className="f-wood" strokeWidth="3" />
              <rect x="444" y="428" width="108" height="120" rx="3" className="f-cream" />
              <path d="M498 458l28 15-28 15-28-15z" className="f-iris1" strokeWidth="3" />
              <path d="M470 473l28 15v32l-28-15z" className="f-iris2" strokeWidth="3" />
              <path d="M526 473l-28 15v32l28-15z" className="f-iris3" strokeWidth="3" />
              <path d="M532 446v10M527 451h10" className="ws-spark" strokeWidth="3" />
              <rect x="436" y="548" width="124" height="12" rx="3" className="f-wood2" strokeWidth="3" />
              <path d="M520 544l40-30" strokeWidth="6" />
              <path d="M556 517l10-8" className="ws-coral-line" strokeWidth="6" />
            </Obj>

            {/* NotchKit: the MacBook, its notch opening into a player. */}
            <Obj k="notchkit">
              <rect x="618" y="410" width="264" height="192" rx="14" className="f-bezel" />
              <rect x="630" y="422" width="240" height="168" rx="6" fill="url(#ws-screen)" strokeWidth="3" />
              <rect x="652" y="458" width="112" height="76" rx="6" className="f-cream" strokeWidth="3" />
              <path d="M664 476h56M664 492h80M664 508h40" className="ws-thin2" />
              <rect x="782" y="486" width="68" height="60" rx="6" className="f-cream" strokeWidth="3" />
              <rect x="694" y="566" width="112" height="14" rx="7" className="f-glass" strokeWidth="2.5" />
              <g className="ws-notch">
                <rect x="696" y="421" width="108" height="26" rx="13" className="f-bezel" stroke="none" />
                <rect x="706" y="426" width="16" height="16" rx="4" className="f-coral" stroke="none" />
                {[0, 1, 2, 3].map((i) => <rect key={i} x={778 + i * 6} y="428" width="3" height="12" rx="1.5" className="f-mustard ws-eq" style={{ animationDelay: `${-i * 0.22}s` }} stroke="none" />)}
              </g>
              <path d="M598 602h304l28 38H570z" className="f-metal" />
              <path d="M716 616h68" className="ws-thin2" />
            </Obj>

            {/* Notes: a notebook, open. */}
            <Obj k="notes">
              <path d="M944 634l74-10 76 10v-110l-76-10-74 12z" className="f-coral" />
              <path d="M952 628l66-8v-102l-66 12z" className="f-cream" strokeWidth="3" />
              <path d="M1018 620l68 8v-98l-68-12z" className="f-cream" strokeWidth="3" />
              <path d="M962 548l46-6M962 564l46-6M962 580l38-5M962 596l42-5" className="ws-thin2" />
              <path d="M1028 590l12-16 10 8 12-22 14 10" fill="none" className="ws-coral-line" strokeWidth="3" />
              <path d="M1028 548l46 6M1028 564l30 4" className="ws-thin2" />
              <rect x="940" y="630" width="160" height="10" rx="3" className="f-wood2" strokeWidth="3" />
              <path d="M1046 626l70-44" strokeWidth="9" />
              <path d="M1046 626l70-44" className="ws-mustard-line" strokeWidth="4" />
            </Obj>

            {/* The hexapod. */}
            <Obj k="hexapod">
              {[1172, 1216, 1258].map((x, i) => (
                <path key={`b${x}`} className={`ws-m ws-leg ws-leg-${i % 2}`} d={`M${x} 588l${i === 0 ? -14 : 14} -22l${i === 0 ? -8 : 12} 74`} fill="none" strokeWidth="8" style={{ transformOrigin: `${x}px 588px`, opacity: 0.55 }} />
              ))}
              <rect x="1140" y="560" width="130" height="40" rx="18" className="f-teal" />
              <rect x="1162" y="546" width="86" height="18" rx="9" className="f-teal2" strokeWidth="3" />
              <rect x="1262" y="564" width="32" height="28" rx="9" className="f-teal" />
              <circle cx="1281" cy="575" r="5" className="f-cream" strokeWidth="2.5" />
              <path d="M1290 566l8-10" strokeWidth="3" />
              {[1160, 1205, 1250].map((x, i) => (
                <g key={`f${x}`} className={`ws-m ws-leg ws-leg-${(i + 1) % 2}`} style={{ transformOrigin: `${x}px 592px` }}>
                  <path d={`M${x} 592l${i === 0 ? -16 : i === 1 ? -4 : 16} -24l${i === 0 ? -12 : i === 1 ? -6 : 14} 72`} fill="none" strokeWidth="9" />
                  <path d={`M${x} 592l${i === 0 ? -16 : i === 1 ? -4 : 16} -24l${i === 0 ? -12 : i === 1 ? -6 : 14} 72`} fill="none" className="ws-teal-line" strokeWidth="4" />
                </g>
              ))}
            </Obj>

            {/* The two-wheeler, balancing. */}
            <Obj k="two-wheeler">
              <g className="ws-m ws-wobble">
                <path d="M1360 502v-26" strokeWidth="3" />
                <circle cx="1360" cy="472" r="6" className="f-coral" strokeWidth="3" />
                <rect x="1336" y="500" width="48" height="98" rx="12" className="f-blue" />
                <rect x="1344" y="512" width="32" height="22" rx="6" className="f-bezel" strokeWidth="3" />
                <g className="ws-blink"><rect x="1351" y="519" width="5" height="8" rx="2" className="f-cream" stroke="none" /><rect x="1364" y="519" width="5" height="8" rx="2" className="f-cream" stroke="none" /></g>
              </g>
              <circle cx="1360" cy="612" r="28" className="f-bezel" />
              <circle cx="1360" cy="612" r="10" className="f-metal" strokeWidth="3" />
            </Obj>

            {/* A mug, still warm. */}
            <g aria-hidden="true">
              <path d="M1432 584q-8-12 0-22M1448 584q-8-12 0-22" fill="none" className="ws-steam" strokeWidth="3" />
              <path d="M1464 604h8a12 12 0 0 1 0 24h-8" fill="none" strokeWidth="5" />
              <rect x="1420" y="592" width="46" height="48" rx="6" className="f-cream" />
              <path d="M1420 610h46" className="ws-coral-line" strokeWidth="6" />
            </g>

            {/* The desk lamp. */}
            <Obj k="lamp">
              <rect x="1500" y="626" width="60" height="14" rx="4" className="f-bezel" />
              <path d="M1524 626l-16-140h8l16 140z" className="f-mustard" strokeWidth="3" />
              <path d="M1508 486l-76-74 6-6 76 74z" className="f-mustard" strokeWidth="3" />
              <circle cx="1512" cy="484" r="8" className="f-bezel" strokeWidth="3" />
              <path d="M1410 398l46 20-18 38-56-18z" className="f-mustard" />
              <circle cx="1410" cy="446" r="8" className="f-cream ws-bulb" strokeWidth="3" />
            </Obj>

            {/* On the floor: an autonomous toy car, and a battery that charges when it brakes. */}
            <Obj k="autonomy">
              <path d="M380 818q-30 0-44 18M396 818q30 0 44 18" fill="none" className="ws-ping" strokeWidth="3" />
              <path d="M300 892v-30q0-10 10-10h30l22-26h58l22 26h22q10 0 10 10v30z" className="f-coral" />
              <path d="M368 834h50l14 18h-78z" className="f-artsky" strokeWidth="3" />
              <rect x="374" y="808" width="30" height="18" rx="6" className="f-bezel" strokeWidth="3" />
              <circle cx="336" cy="896" r="16" className="f-bezel" />
              <circle cx="440" cy="896" r="16" className="f-bezel" />
              <circle cx="336" cy="896" r="5" className="f-metal" strokeWidth="2" />
              <circle cx="440" cy="896" r="5" className="f-metal" strokeWidth="2" />
            </Obj>
            <Obj k="regen">
              <rect x="528" y="832" width="20" height="10" rx="2" className="f-metal" strokeWidth="3" />
              <rect x="512" y="840" width="52" height="72" rx="8" className="f-teal" />
              <rect x="520" y="886" width="36" height="18" rx="3" className="f-mustard ws-charge" stroke="none" />
              <path d="M542 852l-12 20h10l-6 16 16-22h-10l6-14z" className="f-cream" strokeWidth="2.5" />
            </Obj>
            {/* A box of parts. */}
            <g aria-hidden="true">
              <path d="M640 812h170v100H640z" className="f-box" />
              <path d="M640 812l-18-24h150l38 24M810 812l18-26" className="f-box" />
              <text x="725" y="874" className="ws-mono ws-box" textAnchor="middle">PARTS</text>
              <path d="M690 812v-26M708 812l10-34M748 812l-6-22" strokeWidth="5" />
            </g>
          </g>

          {/* The label for whatever is under the pointer, above everything. */}
          {tag && (
            <g className="ws-tag" transform={`translate(${tag.tag[0]} ${tag.tag[1]})`} aria-hidden="true">
              <rect x={-tagW / 2} y={tag.below ? 14 : -74} width={tagW} height="60" rx="12" />
              <path d={tag.below ? "M-10 15l10-12 10 12z" : "M-10 -15l10 12 10-12z"} />
              <text x="0" y={tag.below ? 42 : -46} textAnchor="middle" className="ws-tag-title">{tag.label}</text>
              <text x="0" y={tag.below ? 62 : -26} textAnchor="middle" className="ws-tag-sub">{tag.sub.toUpperCase()}{notes[hover!] ? ` · ${notes[hover!]} NOTE${notes[hover!] > 1 ? "S" : ""}` : ""}</text>
            </g>
          )}
        </svg>
      </div>

      {!sheet && <p className="ws-hint" aria-hidden="true"><span className="ws-hint-wide">Click anything on the bench</span><span className="ws-hint-narrow">Swipe to look around · tap anything</span></p>}

      {sheet && (
        <>
          <div className={`ws-backdrop${closing ? " is-closing" : ""}`} onClick={close} />
          <Sheet key={sheet} closing={closing} onClose={close} label={open?.title ?? role?.name ?? page?.title ?? ""}>
            {open ? (
              <>
                <p className="ws-kicker"><span>{open.no}</span><span className={`status status-${open.status === "Building" ? "go" : open.status === "In progress" ? "work" : open.status === "Reading" ? "read" : "explore"}`}>{open.status}</span></p>
                <h2 className="ws-sheet-title">{open.title}</h2>
                <p className="ws-sheet-text">{open.body}</p>
                <p className="card-note">{open.margin}</p>
                <div className="card-links">
                  {open.link && <a className="card-link" href={open.link.href} target="_blank" rel="noopener">{open.link.label}<span aria-hidden="true">↗</span></a>}
                  {notes[open.key] ? <Link className="card-link" href={`/notes?topic=${open.key}`}>{notes[open.key]} note{notes[open.key] > 1 ? "s" : ""}<span aria-hidden="true">→</span></Link> : null}
                </div>
              </>
            ) : role ? (
              <>
                <p className="ws-kicker"><span>{role.role}</span></p>
                <h2 className="ws-sheet-title">{role.name}</h2>
                <p className="ws-sheet-text">{role.what}</p>
                <a className="card-link" href={role.href} target="_blank" rel="noopener">{role.href.replace(/^https?:\/\/(www\.)?/, "")}<span aria-hidden="true">↗</span></a>
                <p className="ws-sub">What I built there</p>
                <ul className="ws-built">
                  {work.built.filter((b) => b.for === role.key).map((b) => (
                    <li key={b.name}>
                      <a href={b.href} target="_blank" rel="noopener">
                        <span className="ws-built-name">{b.name}</span>
                        <span className="ws-built-what">{b.what}</span>
                        <span className="ws-built-host">{b.href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}<span aria-hidden="true">↗</span></span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : page ? (
              <>
                <p className="ws-kicker"><span>{page.kicker}</span></p>
                <h2 className="ws-sheet-title">{page.title}</h2>
                {page.body}
              </>
            ) : null}
          </Sheet>
        </>
      )}
    </div>
    </Scene.Provider>
  );
}

// A sheet that rises from the bottom. Drag its handle (or the top of it) down to close, or press Escape.
function Sheet({ children, closing, onClose, label }: { children: ReactNode; closing: boolean; onClose: () => void; label: string }) {
  const el = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; dy: number } | null>(null);
  const [dy, setDy] = useState(0);
  useEffect(() => { el.current?.focus(); }, []);
  const down = (e: React.PointerEvent) => { drag.current = { y: e.clientY, dy: 0 }; (e.target as Element).setPointerCapture(e.pointerId); };
  const move = (e: React.PointerEvent) => { if (!drag.current) return; drag.current.dy = Math.max(0, e.clientY - drag.current.y); setDy(drag.current.dy); };
  const up = () => { const d = drag.current?.dy ?? 0; drag.current = null; if (d > 90) onClose(); else setDy(0); };
  return (
    <div
      ref={el} className={`ws-sheet${closing ? " is-closing" : ""}${dy ? " is-dragging" : ""}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
      style={dy ? { transform: `translateY(${dy}px)` } : undefined}
    >
      <div className="ws-grab" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}><span /></div>
      <button className="ws-close" onClick={onClose} aria-label="Close">×</button>
      <div className="ws-sheet-body">{children}</div>
    </div>
  );
}
