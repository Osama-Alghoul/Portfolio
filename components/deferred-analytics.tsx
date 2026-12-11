"use client";

// Vercel Analytics + Speed Insights, loaded once the page is idle after load so neither their
// code nor their scripts compete with first render. Page views are still recorded: the
// analytics script reports the current URL when it starts.
import { useEffect, useState, type ComponentType } from "react";

type Loaded = { Analytics: ComponentType; SpeedInsights: ComponentType };

export default function DeferredAnalytics() {
  const [mods, setMods] = useState<Loaded | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = () =>
      Promise.all([
        import("@vercel/analytics/next"),
        import("@vercel/speed-insights/next"),
      ]).then(([a, s]) => {
        if (!cancelled) setMods({ Analytics: a.Analytics, SpeedInsights: s.SpeedInsights });
      });

    const schedule = () => {
      if ("requestIdleCallback" in window) {
        const id = window.requestIdleCallback(load, { timeout: 4000 });
        return () => window.cancelIdleCallback(id);
      }
      const id = setTimeout(load, 2000);
      return () => clearTimeout(id);
    };

    let cancelScheduled: (() => void) | undefined;
    const onLoad = () => (cancelScheduled = schedule());
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
      cancelScheduled?.();
    };
  }, []);

  if (!mods) return null;
  const { Analytics, SpeedInsights } = mods;
  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
