import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono, IBM_Plex_Sans, Instrument_Serif } from "next/font/google";
import { themeScript } from "@/components/ThemeSwitch";
import "./globals.css";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif" });
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-sans" });
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Caleb-Livingstone Emmanuel",
  description: "Robots, software, material science, and the companies around them. What I'm building, reading and running, and KhronaHQ.",
  metadataBase: new URL("https://www.caleblivingstone.xyz"),
  openGraph: { title: "Caleb-Livingstone Emmanuel", description: "I build things that move, think and last.", type: "website", url: "/", siteName: "Caleb-Livingstone Emmanuel" },
  twitter: { card: "summary_large_image", title: "Caleb-Livingstone Emmanuel", description: "I build things that move, think and last.", creator: "@caystone_99" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#17120e" },
    { media: "(prefers-color-scheme: light)", color: "#f6eedf" },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The theme is set by the script before paint, not here: if React owned data-theme, refreshing the page after a
    // save would put it back to dark. Without the attribute the site is dark, too.
    <html lang="en" className={`${display.variable} ${serif.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
