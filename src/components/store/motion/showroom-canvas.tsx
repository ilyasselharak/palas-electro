"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Device can afford the ambient scene: motion allowed, no Save-Data, ≥ 4 cores, WebGL available. */
function canRunScene() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if ((navigator.hardwareConcurrency ?? 4) < 4) return false;
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/**
 * Hero background canvas. Three.js is imported only after the browser is idle, so it never competes
 * with the LCP; until then (and whenever the scene is skipped) the CSS showroom grid underneath shows.
 */
export function ShowroomCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !canRunScene()) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    const load = () =>
      import("./showroom-scene").then(({ mountShowroom }) => {
        if (cancelled) return;
        dispose = mountShowroom(canvas, { rtl: document.documentElement.dir === "rtl" });
        setReady(true);
      });
    const idle = window.requestIdleCallback ? window.requestIdleCallback(load, { timeout: 2500 }) : window.setTimeout(load, 1200);
    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      dispose?.();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={cn("pointer-events-none transition-opacity duration-1000", ready ? "opacity-100" : "opacity-0", className)} />;
}
