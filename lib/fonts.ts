// Self-hosted fonts. Committed to the repo so builds never fetch from Google Fonts
// (those fetches made builds hang) and pages never connect to a third-party font host.
// Inter: latin subset, variable weight 100–900. IBM Plex Sans Arabic: arabic subset;
// latin glyphs in Arabic text fall through to Inter (see blog.css font stacks).
import localFont from "next/font/local";

export const inter = localFont({
  src: "../assets/fonts/Inter-latin-var.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
  fallback: ["system-ui", "Arial", "sans-serif"],
});

export const plexArabic = localFont({
  src: [
    { path: "../assets/fonts/IBMPlexSansArabic-arabic-400.woff2", weight: "400", style: "normal" },
    { path: "../assets/fonts/IBMPlexSansArabic-arabic-600.woff2", weight: "600", style: "normal" },
    { path: "../assets/fonts/IBMPlexSansArabic-arabic-700.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--font-arabic",
});
