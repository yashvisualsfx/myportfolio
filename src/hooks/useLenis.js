import { useEffect } from "react";
import Lenis from "lenis";

/** Module-level handle so components outside the hook (e.g. Navigation) can call lenis.scrollTo. */
export const lenisRef = { current: null };

/**
 * Sets up smooth scrolling and drives Motion's scroll-linked transforms
 * (useScroll reads window.scrollY, which Lenis keeps in sync) via rAF.
 * Skipped entirely under prefers-reduced-motion.
 */
export function useLenis(enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
    });

    lenisRef.current = lenis;

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled]);
}
