import Link from "next/link";
import type { ReactNode } from "react";
import { elsewhere, person } from "@/lib/content";
import { getWeather } from "@/lib/weather";
import { SketchFilter } from "./Sketch";
import Stations from "./Stations";
import ThemeSwitch from "./ThemeSwitch";

// Every page's frame: the top bar with Cotonou's sky and the light/dark switch, and the footer.
export default async function Shell({ children }: { children: ReactNode }) {
  const weather = await getWeather();
  return (
    <>
      <SketchFilter />
      <div className="page">
        <header className="top">
          <nav className="top-nav" aria-label="Site">
            <Link href="/" className="handle">{person.name}</Link>
            <Link href="/works" className="top-link">Works</Link>
            <Link href="/notes" className="top-link">Notes</Link>
          </nav>
          <div className="top-end">
            <Stations weather={weather} />
            <ThemeSwitch />
          </div>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <p className="foot-big">Building something that moves, thinks or lasts? <span>Say hello.</span></p>
          <ul className="foot-links">
            {elsewhere.map((l) => <li key={l.label}><a href={l.href} rel="me noopener" target="_blank">{l.label}<span aria-hidden="true">↗</span></a></li>)}
            <li><Link href="/works">Works</Link></li>
            <li><Link href="/notes">Notes</Link></li>
          </ul>
          <p className="foot-note">{person.name} · @{person.handle} · Cotonou, Benin</p>
        </footer>
      </div>
    </>
  );
}
