import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { posters, posterFilters } from "../../data/posters";
import "./Posters.css";

export function Posters({ reducedMotion }) {
  const [filter, setFilter] = useState("all");
  const [openSlug, setOpenSlug] = useState(null);
  const headingRef = useRef(null);
  const headingInView = useInView(headingRef, { amount: 0.6, once: true });
  const closeRef = useRef(null);
  const lastTriggerRef = useRef(null);

  const visible = useMemo(() => {
    const rule = posterFilters.find((f) => f.key === filter) ?? posterFilters[0];
    return posters.filter(rule.match);
  }, [filter]);

  const openIndex = visible.findIndex((p) => p.slug === openSlug);
  const open = openIndex !== -1;
  const active = open ? visible[openIndex] : null;

  function step(delta) {
    setOpenSlug((slug) => {
      const i = visible.findIndex((p) => p.slug === slug);
      if (i === -1) return slug;
      return visible[(i + delta + visible.length) % visible.length].slug;
    });
  }

  useEffect(() => {
    if (open) {
      closeRef.current?.focus();
    } else {
      lastTriggerRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    function handleKeyDown(e) {
      if (e.key === "Escape") setOpenSlug(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // `step` closes over `visible`, so the listener must follow the filter
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, visible]);

  return (
    <>
      <section id="posters" className="posters">
        <div className="container">
          <div className="section-heading posters__heading" ref={headingRef}>
            <motion.h2
              className="posters__title"
              initial={reducedMotion ? undefined : { clipPath: "inset(0 0 100% 0)" }}
              animate={
                reducedMotion
                  ? undefined
                  : { clipPath: headingInView ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)" }
              }
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            >
              Design Work
            </motion.h2>
            <span className="eyebrow">Campaigns, Print &amp; Product</span>
          </div>

          <div className="posters__filters" role="group" aria-label="Filter design work">
            {posterFilters.map((f) => {
              const count = posters.filter(f.match).length;
              const isActive = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  className={`posters__chip ${isActive ? "is-active" : ""}`}
                  aria-pressed={isActive}
                  onClick={() => setFilter(f.key)}
                >
                  {isActive && (
                    <motion.span
                      className="posters__chip-bg"
                      layoutId="poster-chip"
                      aria-hidden="true"
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 36, mass: 0.7 }
                      }
                    />
                  )}
                  <span className="posters__chip-label">{f.label}</span>
                  <span className="posters__chip-count">{String(count).padStart(2, "0")}</span>
                </button>
              );
            })}
          </div>

          {/* Keyed by filter so the list remounts and the new set staggers in.
              An AnimatePresence exit was tried first: `popLayout` takes the
              outgoing tiles out of flow but never finishes their exit here, so
              they pile up in the DOM. A remount is deterministic. */}
          <ul className="posters__grid" key={filter}>
            {visible.map((poster, i) => (
              <motion.li
                key={poster.slug}
                className="posters__item"
                data-span={filter === "all" && ["03", "04", "05", "06"].includes(poster.id) ? 3 : poster.span}
                style={{ "--span": filter === "all" && ["03", "04", "05", "06"].includes(poster.id) ? 3 : poster.span, "--ratio": filter === "all" && poster.id === "07" ? "1.418" : poster.ratio }}
                initial={reducedMotion ? undefined : { opacity: 0, y: 18 }}
                animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              >
                <button
                  className="posters__button"
                  data-cursor="view"
                  onClick={(e) => {
                    lastTriggerRef.current = e.currentTarget;
                    setOpenSlug(poster.slug);
                  }}
                  aria-label={`View ${poster.title} full size`}
                >
                  <img
                    className="posters__image"
                    src={poster.src}
                    alt={`${poster.title} — ${poster.category}`}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="posters__scrim" aria-hidden="true" />
                  <span className="posters__caption">
                    <span className="posters__caption-title">{poster.title}</span>
                    <span className="eyebrow">{poster.category}</span>
                  </span>
                  <span className="posters__index eyebrow" aria-hidden="true">
                    {poster.id}
                  </span>
                </button>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* Deliberately NOT wrapped in AnimatePresence. In this motion build an
          exiting child animates but is never unmounted, which for a fixed,
          opacity-only overlay leaves an invisible-but-clickable lightbox over
          the page — i.e. it never closes. Entrance-only animation instead. */}
      {open && (
          <motion.div
            className="posters__modal"
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            onClick={() => setOpenSlug(null)}
          >
            <motion.figure
              className="posters__modal-figure"
              key={active.slug}
              initial={reducedMotion ? undefined : { scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                className="posters__modal-image"
                src={active.src}
                alt={`${active.title} — ${active.category}`}
              />
              <figcaption className="posters__modal-caption">
                <span>{active.title}</span>
                <span className="eyebrow">
                  {active.category} &middot; {openIndex + 1} / {visible.length}
                </span>
              </figcaption>
            </motion.figure>

            {visible.length > 1 && (
              <>
                <button
                  className="posters__nav posters__nav--prev"
                  aria-label="Previous"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(-1);
                  }}
                >
                  <Chevron />
                </button>
                <button
                  className="posters__nav posters__nav--next"
                  aria-label="Next"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(1);
                  }}
                >
                  <Chevron />
                </button>
              </>
            )}

            <button
              ref={closeRef}
              className="posters__close"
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

function Chevron() {
  return (
    <svg width="22" height="22" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M12 4l-6 6 6 6"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
