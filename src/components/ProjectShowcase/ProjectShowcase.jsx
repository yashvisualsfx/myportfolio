import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { projects } from "../../data/projects";
import { ProjectRow } from "./ProjectRow";
import "./ProjectShowcase.css";

export function ProjectShowcase({ reducedMotion }) {
  const [active, setActive] = useState(0);

  return (
    <section id="work" className="work">
      <div className="container work__header section-heading">
        <motion.h2
          className="work__title"
          initial={reducedMotion ? undefined : { y: "100%" }}
          whileInView={reducedMotion ? undefined : { y: "0%" }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          Selected Work
        </motion.h2>
        <div className="work__counter" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.span
              key={active}
              initial={reducedMotion ? undefined : { y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reducedMotion ? undefined : { y: -12, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              {String(active + 1).padStart(2, "0")}
            </motion.span>
          </AnimatePresence>
          <span className="work__counter-total">/ {String(projects.length).padStart(2, "0")}</span>
        </div>
      </div>

      <div className="work__list">
        {projects.map((project, i) => (
          <ProjectRow
            key={project.id}
            project={project}
            index={i}
            onEnter={setActive}
            reducedMotion={reducedMotion}
          />
        ))}
      </div>
    </section>
  );
}
