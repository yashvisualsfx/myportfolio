import { useRef } from "react";
import { motion, useInView, useScroll, useSpring } from "motion/react";
import { process } from "../../data/expertise";
import "./Process.css";

export function Process({ reducedMotion }) {
  const listRef = useRef(null);
  const headingRef = useRef(null);
  const headingInView = useInView(headingRef, { amount: 0.6, once: true });

  // rail fills from the moment the list reaches the lower third of the
  // viewport until its last row clears the middle
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 80%", "end 55%"],
  });
  const railScale = useSpring(scrollYProgress, { stiffness: 220, damping: 40, mass: 0.6 });

  return (
    <section className="process">
      <div className="container">
        <div className="section-heading process__heading" ref={headingRef}>
          <motion.h2
            className="process__title"
            initial={reducedMotion ? undefined : { clipPath: "inset(0 0 100% 0)" }}
            animate={
              reducedMotion
                ? undefined
                : { clipPath: headingInView ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)" }
            }
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            Process
          </motion.h2>
          <span className="eyebrow">How it comes together &mdash; 05 Steps</span>
        </div>

        <ol className="process__list" ref={listRef}>
          <span className="process__rail" aria-hidden="true">
            <motion.span
              className="process__rail-fill"
              style={reducedMotion ? { scaleY: 1 } : { scaleY: railScale }}
            />
          </span>

          {process.map((step, i) => (
            <li key={step.id} className="process__item">
              <motion.div
                className="process__row"
                initial={reducedMotion ? undefined : { opacity: 0, y: 28 }}
                whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.7, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="process__node" aria-hidden="true" />
                <span className="process__index">{step.id}</span>
                <span className="process__title">{step.title}</span>
                <span className="process__note">{step.note}</span>
              </motion.div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
