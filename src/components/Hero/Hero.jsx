import { Suspense, lazy, useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useMousePosition } from "../../hooks/useMousePosition";
import { scrollToId } from "../../hooks/scrollTo";
import "./Hero.css";

const HeroScene = lazy(() => import("../../three/HeroScene").then((m) => ({ default: m.HeroScene })));

export function Hero({ timeline, reducedMotion, isMobile, dpr }) {
  const sectionRef = useRef(null);
  const emergeRef = useRef(reducedMotion ? 1 : 0);
  const pointer = useMousePosition({ stiffness: 50, damping: 18 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, isMobile ? 60 : 140]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const sceneScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);

  useEffect(() => {
    if (reducedMotion) {
      emergeRef.current = 1;
      return undefined;
    }
    const startTime = performance.now();
    let raf;
    function tick(now) {
      const elapsed = (now - startTime) / 1000;
      const t = (elapsed - timeline.emergeStart) / timeline.emergeDuration;
      emergeRef.current = Math.min(Math.max(t, 0), 1) ** 0.7;
      if (t < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, timeline]);

  const quality = isMobile ? "low" : "high";

  const maskTransition = (delay) => ({
    delay,
    duration: reducedMotion ? 0.4 : 1.1,
    ease: [0.16, 1, 0.3, 1],
  });

  return (
    <section id="hero" ref={sectionRef} className="hero">
      <motion.div className="hero__scene" style={reducedMotion ? undefined : { scale: sceneScale }}>
        <Suspense fallback={null}>
          <HeroScene pointer={pointer} emergeRef={emergeRef} quality={quality} dpr={dpr} />
        </Suspense>
      </motion.div>

      <div className="hero__vignette" aria-hidden="true" />

      <motion.div
        className="hero__content"
        style={reducedMotion ? undefined : { y: contentY, opacity: contentOpacity }}
      >
        <div className="container hero__grid">
          <p className="eyebrow hero__eyebrow">Cut to Perfection</p>

          <h1 className="hero__headline">
            <span className="reveal-mask">
              <motion.span
                className="hero__line"
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={maskTransition(timeline.headline)}
              >
                Visuals that refuse
              </motion.span>
            </span>
            <span className="reveal-mask">
              <motion.span
                className="hero__line"
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={maskTransition(timeline.headline + 0.12)}
              >
                to stay still.
              </motion.span>
            </span>
          </h1>

          <motion.p
            className="hero__sub"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: timeline.subtext, duration: reducedMotion ? 0.4 : 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            A multidisciplinary creative working across motion, design, interfaces
            and immersive digital experiences.
          </motion.p>

          <motion.div
            className="hero__cta"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: timeline.cta, duration: reducedMotion ? 0.4 : 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <MagneticButton onClick={() => scrollToId("work")}>Explore Selected Work</MagneticButton>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        className="hero__scroll-cue"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: timeline.cta + 0.6, duration: 0.8 }}
      >
        <span className="hero__scroll-line" aria-hidden="true" />
        <span>Scroll</span>
      </motion.div>

      <motion.div
        className="hero__vertical-label"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: timeline.cta + 0.6, duration: 0.8 }}
        aria-hidden="true"
      >
        Portfolio &mdash; 2026
      </motion.div>
    </section>
  );
}

function MagneticButton({ children, onClick }) {
  const ref = useRef(null);

  function handleMove(e) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    el.style.transform = `translate(${relX * 0.25}px, ${relY * 0.35}px)`;
  }
  function handleLeave() {
    if (ref.current) ref.current.style.transform = "translate(0, 0)";
  }

  return (
    <button
      ref={ref}
      className="btn-primary magnetic-btn"
      data-cursor="open"
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <span>{children}</span>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
