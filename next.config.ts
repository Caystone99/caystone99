import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The study timetable is read from disk when the home page renders, so it has to ship with the server code.
  outputFileTracingIncludes: { "/": ["./lib/timetable.ics"] },
};

export default nextConfig;
