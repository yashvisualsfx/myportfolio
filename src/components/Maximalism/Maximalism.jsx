import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { maximalism, comingSoon } from "../../data/maximalism";
import "./Maximalism.css";

const EASE = [0.16, 1, 0.3, 1];

export function Maximalism({ reducedMotion }) {
  const [openSlug, setOpenSlug] = useState(null);
  const sectionRef = useRef(null);
  const closeRef = useRef(null);
  const lastTriggerRef = useRef(null);

  const active = maximalism.find((w) => w.slug === openSlug) ?? null;

  // Slow counter-scroll on the whole tile. Translating the tile rather than
  // the image inside it keeps the artwork uncropped — the poster is exactly
  // 3/4, so any inner drift would have to eat the top and bottom of it.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const drift = useTransform(scrollYProgress, [0, 1], [26, -26]);

  useEffect(() => {
    if (active) closeRef.current?.focus();
    else lastTriggerRef.current?.focus();
  }, [active]);

  useEffect(() => {
    if (!active) return undefined;
    function onKey(e) {
      if (e.key === "Escape") setOpenSlug(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <>
      <section id="maximalism" className="maxi" ref={sectionRef}>
        <span className="maxi__bleed" aria-hidden="true" />

        <div className="container">
          <div className="section-heading maxi__heading">
            <h2 className="maxi__title">
              <Letters text="Maximalism" reducedMotion={reducedMotion} />
            </h2>
            <span className="eyebrow">More Is More &middot; Volume 01</span>
          </div>

          <Ticker reducedMotion={reducedMotion} />

          {maximalism.map((work) => (
            <div className="maxi__layout" key={work.slug}>
              <PosterCard
                work={work}
                drift={drift}
                reducedMotion={reducedMotion}
                onOpen={(el) => {
                  lastTriggerRef.current = el;
                  setOpenSlug(work.slug);
                }}
              />

              <motion.div
                className="maxi__panel"
                initial={reducedMotion ? undefined : { opacity: 0, y: 28 }}
                whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.7, ease: EASE }}
              >
                <span className="eyebrow maxi__slug">
                  {work.id} / {work.category} / {work.year}
                </span>

                <h3 className="maxi__work-title">
                  {work.title}
                  <span className="maxi__work-alt" lang="hi">
                    {work.titleAlt}
                  </span>
                </h3>

                {work.body.map((para, i) => (
                  <motion.p
                    key={i}
                    className="maxi__body"
                    initial={reducedMotion ? undefined : { opacity: 0, y: 14 }}
                    whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.6, delay: 0.1 + i * 0.12, ease: EASE }}
                  >
                    {para}
                  </motion.p>
                ))}

                <dl className="maxi__meta">
                  {work.meta.map((row, i) => (
                    <motion.div
                      key={row.label}
                      className="maxi__meta-row"
                      initial={reducedMotion ? undefined : { opacity: 0, x: -10 }}
                      whileInView={reducedMotion ? undefined : { opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.8 }}
                      transition={{ duration: 0.5, delay: i * 0.07, ease: EASE }}
                    >
                      <dt className="eyebrow">{row.label}</dt>
                      <dd>{row.value}</dd>
                    </motion.div>
                  ))}
                </dl>

                <ul className="maxi__tags">
                  {work.tags.map((tag, i) => (
                    <motion.li
                      key={tag}
                      initial={reducedMotion ? undefined : { opacity: 0, scale: 0.86 }}
                      whileInView={reducedMotion ? undefined : { opacity: 1, scale: 1 }}
                      viewport={{ once: true, amount: 0.8 }}
                      transition={{ duration: 0.4, delay: i * 0.05, ease: EASE }}
                    >
                      {tag}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </div>
          ))}

          <ComingSoon reducedMotion={reducedMotion} />
        </div>
      </section>

      {/* Entrance-only, same as the Posters lightbox: an exiting overlay in
          this motion build animates but never unmounts, which would leave an
          invisible click-trap over the page. */}
      {active && (
        <motion.div
          className="maxi__modal"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          onClick={() => setOpenSlug(null)}
        >
          <motion.figure
            className="maxi__modal-figure"
            initial={reducedMotion ? undefined : { scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              className="maxi__modal-image"
              src={active.full}
              alt={`${active.title} — ${active.category}`}
            />
            <figcaption className="maxi__modal-caption">
              <span>
                {active.title} &middot; {active.titleAlt}
              </span>
              <span className="eyebrow">
                {active.category} &middot; {active.year}
              </span>
            </figcaption>
          </motion.figure>

          <button
            ref={closeRef}
            className="maxi__close"
            onClick={() => setOpenSlug(null)}
            aria-label="Close"
          >
            Close
          </button>
        </motion.div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------
   Poster tile — pointer tilt, a sheen that tracks the cursor, and a
   spinning seal in the corner. The tilt listener is bound per card, not
   globally, so the maths stays in the card's own coordinate space.
   ------------------------------------------------------------------ */
function PosterCard({ work, drift, reducedMotion, onOpen }) {
  const cardRef = useRef(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const spring = { stiffness: 140, damping: 18, mass: 0.6 };
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-9, 9]), spring);
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [7, -7]), spring);

  function handleMove(e) {
    if (reducedMotion) return;
    const el = cardRef.current;
    const r = el?.getBoundingClientRect();
    if (!r) return;
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    rawX.set(nx);
    rawY.set(ny);
    el.style.setProperty("--sheen-x", `${(nx + 0.5) * 100}%`);
    el.style.setProperty("--sheen-y", `${(ny + 0.5) * 100}%`);
  }

  function handleLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  return (
    <motion.div
      className="maxi__stage"
      initial={reducedMotion ? undefined : { opacity: 0, y: 40, rotate: -1.5 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, ease: EASE }}
    >
      <motion.button
        ref={cardRef}
        className="maxi__card"
        style={{
          rotateX,
          rotateY,
          y: reducedMotion ? 0 : drift,
          "--ratio": work.ratio,
          "--accent": work.accent,
        }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={(e) => onOpen(e.currentTarget)}
        data-cursor="view"
        aria-label={`View ${work.title} full size`}
      >
        <img
          className="maxi__image"
          src={work.src}
          alt={`${work.title} — ${work.category}`}
          loading="lazy"
          decoding="async"
        />
        <span className="maxi__sheen" aria-hidden="true" />
        <span className="maxi__frame" aria-hidden="true" />
        <span className="maxi__card-index eyebrow" aria-hidden="true">
          {work.id}
        </span>
      </motion.button>

      <Seal reducedMotion={reducedMotion} />
    </motion.div>
  );
}

/* Circular "more is more" seal, endlessly rotating. */
function Seal({ reducedMotion }) {
  return (
    <span className={`maxi__seal ${reducedMotion ? "is-still" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <defs>
          <path
            id="maxi-seal-path"
            d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"
            fill="none"
          />
        </defs>
        <text>
          <textPath href="#maxi-seal-path" startOffset="0">
            MORE IS MORE &middot; MORE IS MORE &middot;
          </textPath>
        </text>
      </svg>
      <span className="maxi__seal-core" />
      {/* Rekha reference - Hindi text "रेखा" */}
      <span className="maxi__seal-hindi" aria-hidden="true">'रेखा'</span>
    </span>
  );
}

/* Heading whose letters drop in one after another on first view. */
function Letters({ text, reducedMotion }) {
  return (
    <span className="maxi__letters" aria-label={text}>
      {[...text].map((c, i) => (
        <motion.span
          key={i}
          className="maxi__char"
          aria-hidden="true"
          initial={reducedMotion ? undefined : { y: "110%", rotate: 8, opacity: 0 }}
          whileInView={reducedMotion ? undefined : { y: "0%", rotate: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.8, delay: i * 0.04, ease: EASE }}
        >
          {c}
        </motion.span>
      ))}
    </span>
  );
}

/* Thin marquee rule under the heading — CSS loop, list duplicated once so the
   translate can reset seamlessly at -50%. */
function Ticker({ reducedMotion }) {
  const words = ["Louder", "Layered", "Ornamental", "No Empty Space", "Chrome", "Collage"];
  const run = [...words, ...words];
  return (
    <div className={`maxi__ticker ${reducedMotion ? "is-still" : ""}`} aria-hidden="true">
      <div className="maxi__ticker-track">
        {run.map((w, i) => (
          <span key={i} className="maxi__ticker-item">
            {w}
            <i>✳</i>
          </span>
        ))}
      </div>
    </div>
  );
}

/* The empty slot — dashed, breathing, with a light sweep crossing it. */
function ComingSoon({ reducedMotion }) {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4, once: true });

  return (
    <motion.div
      ref={ref}
      className={`maxi__soon ${reducedMotion ? "is-still" : ""}`}
      initial={reducedMotion ? undefined : { opacity: 0, y: 24 }}
      animate={reducedMotion || !inView ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <span className="maxi__soon-sweep" aria-hidden="true" />
      <div className="maxi__soon-text">
        <span className="eyebrow maxi__soon-eyebrow">
          <span className="maxi__soon-dot" aria-hidden="true" />
          {comingSoon.eyebrow}
        </span>
        <p className="maxi__soon-title">{comingSoon.title}</p>
        <p className="maxi__soon-body">{comingSoon.body}</p>
      </div>
      <span className="maxi__soon-plus" aria-hidden="true">
        +
      </span>
    </motion.div>
  );
}
