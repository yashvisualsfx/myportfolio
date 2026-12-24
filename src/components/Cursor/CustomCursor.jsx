import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import "./CustomCursor.css";

/**
 * Desktop-only custom cursor: dot + trailing ring, spring-smoothed.
 * Reads a `data-cursor` attribute ("view" | "play" | "open") off the
 * nearest ancestor to swap the label + expand the ring, via event
 * delegation so no per-element listeners are needed.
 */
export function CustomCursor({ enabled }) {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 400, damping: 38 });
  const ringY = useSpring(y, { stiffness: 400, damping: 38 });
  const [label, setLabel] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;

    function handleMove(e) {
      x.set(e.clientX);
      y.set(e.clientY);
      if (!visible) setVisible(true);
      const target = e.target.closest?.("[data-cursor]");
      setLabel(target ? target.getAttribute("data-cursor") : null);
    }
    function handleLeave() {
      setVisible(false);
    }

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [enabled, visible, x, y]);

  if (!enabled) return null;

  return (
    <div className="cursor-layer" style={{ opacity: visible ? 1 : 0 }} aria-hidden="true">
      <motion.div className="cursor-dot" style={{ x, y }} />
      <motion.div
        className={`cursor-ring ${label ? "cursor-ring--active" : ""}`}
        style={{ x: ringX, y: ringY }}
        animate={{ scale: label ? 1 : 0.9 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      >
        {label && <span>{label}</span>}
      </motion.div>
    </div>
  );
}
