import { useEffect, useState } from "react";

/**
 * Coarse capability detection used to scale back WebGL / motion complexity
 * on touch devices, small viewports, and when the user prefers less motion.
 */
export function useDeviceCapabilities() {
  const [state, setState] = useState(() => ({
    isTouch: false,
    isMobile: false,
    prefersReducedMotion: false,
    dpr: 1,
  }));

  useEffect(() => {
    const mqTouch = window.matchMedia("(hover: none), (pointer: coarse)");
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function update() {
      setState({
        isTouch: mqTouch.matches,
        isMobile: window.innerWidth < 768,
        prefersReducedMotion: mqMotion.matches,
        dpr: Math.min(window.devicePixelRatio || 1, 1.5),
      });
    }

    update();
    window.addEventListener("resize", update);
    mqTouch.addEventListener("change", update);
    mqMotion.addEventListener("change", update);
    return () => {
      window.removeEventListener("resize", update);
      mqTouch.removeEventListener("change", update);
      mqMotion.removeEventListener("change", update);
    };
  }, []);

  return state;
}
