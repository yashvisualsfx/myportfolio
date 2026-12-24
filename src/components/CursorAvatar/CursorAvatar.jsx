import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import "./CursorAvatar.css";

/**
 * Desktop-only floating avatar that trails the cursor with spring lag,
 * like a companion whose "head" turns to follow wherever the pointer goes.
 */
export function CursorAvatar({ enabled }) {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const springX = useSpring(x, { stiffness: 120, damping: 16, mass: 0.6 });
  const springY = useSpring(y, { stiffness: 120, damping: 16, mass: 0.6 });
  const [visible, setVisible] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    if (enabled) videoRef.current?.play().catch(() => {});
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return undefined;

    function handleMove(e) {
      x.set(e.clientX);
      y.set(e.clientY);
      if (!visible) setVisible(true);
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
    <motion.div
      className="cursor-avatar"
      style={{ x: springX, y: springY, opacity: visible ? 1 : 0 }}
      aria-hidden="true"
    >
      <video
        ref={videoRef}
        className="cursor-avatar__video"
        src="/videos/avatar.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
      />
    </motion.div>
  );
}
