import { useEffect, useRef } from "react";
import { useMotionValue, useSpring } from "motion/react";

/**
 * Normalized (-1..1) pointer position tracked as spring-smoothed motion values.
 * Falls back to center on touch devices (no pointermove events fire).
 */
export function useMousePosition({ stiffness = 60, damping = 20 } = {}) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness, damping });
  const y = useSpring(rawY, { stiffness, damping });
  const frame = useRef(null);

  useEffect(() => {
    function handleMove(e) {
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        rawX.set(nx);
        rawY.set(ny);
      });
    }
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handleMove);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [rawX, rawY]);

  return { x, y };
}
