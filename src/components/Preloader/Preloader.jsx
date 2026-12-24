import { useEffect, useState } from "react";
import { motion } from "motion/react";
import "./Preloader.css";

/**
 * Cinematic loading overlay: black frame -> grain -> a large counter and a
 * filling rule, then a clip-path wipe reveals the hero underneath. Purely
 * presentational; timing comes from `timeline` so it stays in lockstep with
 * the hero.
 *
 * The counter is deliberately the biggest thing on the screen — at mono-micro
 * size in a corner it read as a blank black frame rather than as loading.
 */
export function Preloader({ timeline, reducedMotion }) {
  const [count, setCount] = useState(0);

  // Land on 100% just before the wipe starts instead of hard-coding a
  // duration, so the number never freezes or gets cut off mid-count.
  const countDuration = Math.max(0.4, timeline.preloaderOutStart - 0.15) * 1000;

  useEffect(() => {
    if (reducedMotion) {
      setCount(100);
      return undefined;
    }
    const start = performance.now();
    let raf;
    function tick(now) {
      const t = Math.min((now - start) / countDuration, 1);
      // ease-out so it sprints early and settles, like a real load
      setCount(Math.round((1 - (1 - t) ** 2) * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, countDuration]);

  return (
    <motion.div
      className="preloader"
      initial={{ clipPath: "inset(0 0 0 0)" }}
      animate={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{
        delay: timeline.preloaderOutStart,
        duration: timeline.preloaderOutDuration,
        ease: [0.76, 0, 0.24, 1],
      }}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
    >
      <div className="preloader__grain" aria-hidden="true" />

      <div className="preloader__stage">
        <span className="eyebrow preloader__label">
          Loading
          <i className="preloader__dots" aria-hidden="true">
            <b />
            <b />
            <b />
          </i>
        </span>

        <div className="preloader__count" aria-hidden="true">
          {String(count).padStart(3, "0")}
          <span className="preloader__pct">%</span>
        </div>

        <div className="preloader__bar" aria-hidden="true">
          <span className="preloader__bar-fill" style={{ width: `${count}%` }} />
        </div>

        <span className="eyebrow preloader__name">Abhigyan Ojha &mdash; Cut to Perfection</span>
      </div>

      <div className="preloader__meta" aria-hidden="true">
        <span>PORTFOLIO / 2026</span>
        <span>28.6&deg; N, 77.2&deg; E</span>
      </div>
    </motion.div>
  );
}
