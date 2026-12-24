import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useScroll, useVelocity, useTransform, useSpring } from "motion/react";
import "./Marquee.css";

const WORDS = ["Design", "Motion", "Interaction", "Story"];

export function Marquee({ reducedMotion }) {
  const setRef = useRef(null);
  const [setWidth, setSetWidth] = useState(0);
  const x = useMotionValue(0);
  const directionRef = useRef(1);

  const { scrollY } = useScroll();
  const rawVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(rawVelocity, { stiffness: 300, damping: 40 });
  const skew = useTransform(smoothVelocity, [-2000, 0, 2000], [-8, 0, 8], { clamp: true });

  const wrappedX = useTransform(x, (v) => {
    if (!setWidth) return 0;
    return (((v % setWidth) + setWidth) % setWidth) - setWidth;
  });

  useEffect(() => {
    function measure() {
      if (setRef.current) setSetWidth(setRef.current.getBoundingClientRect().width);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;
    let raf;
    let last = performance.now();
    function tick(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const v = rawVelocity.get();
      if (Math.abs(v) > 40) {
        directionRef.current = v > 0 ? -1 : 1;
      }
      const base = 46; // px/sec base drift
      x.set(x.get() + directionRef.current * base * dt);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, rawVelocity, x]);

  return (
    <section className="marquee" aria-label="Design, Motion, Interaction, Story">
      <motion.div
        className="marquee__track"
        style={reducedMotion ? undefined : { x: wrappedX, skewX: skew }}
      >
        <span className="marquee__set" ref={setRef} aria-hidden="true">
          <MarqueeWords />
        </span>
        <span className="marquee__set" aria-hidden="true">
          <MarqueeWords />
        </span>
      </motion.div>
    </section>
  );
}

function MarqueeWords() {
  return WORDS.map((w) => (
    <span className="marquee__word" key={w}>
      {w}
      <span className="marquee__dot">&times;</span>
    </span>
  ));
}
