import type { Metadata } from "next";
import Shell from "@/components/Shell";
import Work from "@/components/Work";
import { work } from "@/lib/content";

export const metadata: Metadata = {
  title: "Works · Caleb-Livingstone Emmanuel",
  description: "What I've built: products for the companies I work with, and my own, from NotchKit and Atelier to Murales.",
};

// Everything I've shipped, in one place: the roles, and what I built in each, plus my own projects.
export default function Works() {
  const own = work.built.filter((b) => !b.for).length;
  return (
    <Shell>
      <section className="notes-head">
        <p className="label">Works</p>
        <h1 className="h1">What I&apos;ve built, for others and for myself.</h1>
        <p className="intro">
          {work.built.length} products across {work.roles.length} roles, and {own} of my own. Point at a role to see what I built there.
        </p>
      </section>

      <section className="section" aria-label="Roles and products">
        <Work />
      </section>
    </Shell>
  );
}
