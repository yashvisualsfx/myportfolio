import portrait from "./portrait.webp";
import { motion } from "motion/react";
import "./About.css";

const META = [
  { label: "Based in", value: "India" },
  { label: "Focus", value: "Motion / Design / Digital" },
  { label: "Status", value: "Available" },
];

export function About({ reducedMotion }) {
  return (
    <section id="about" className="about">
      <div className="container about__grid">
        <motion.h2
          className="about__statement"
          initial={reducedMotion ? undefined : { opacity: 0, y: 40 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          I design things
          <br />
          people remember.
        </motion.h2>

        <div className="about__side">
          <motion.p
            className="about__bio"
            initial={reducedMotion ? undefined : { opacity: 0, y: 24 }}
            whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            Time spent at the intersection of story and motion — cutting
            films, ads, and visuals for clients who care about the details
            most people never consciously notice.
          </motion.p>

          <dl className="about__meta">
            {META.map((item, i) => (
              <motion.div
                key={item.label}
                className="about__meta-row"
                initial={reducedMotion ? undefined : { opacity: 0, x: 16 }}
                whileInView={reducedMotion ? undefined : { opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.6, delay: 0.2 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              >
                <dt className="eyebrow">{item.label}</dt>
                <dd>{item.value}</dd>
              </motion.div>
            ))}
          </dl>
        </div>

        <div className="about__panel">
          <img
            className="about__panel-image"
            src={portrait}
            alt="Abhigyan Ojha"
            loading="lazy"
            decoding="async"
          />
          <span className="about__panel-corner about__panel-corner--tl" aria-hidden="true" />
          <span className="about__panel-corner about__panel-corner--br" aria-hidden="true" />
          <span className="about__panel-label eyebrow">N&deg; 001 &mdash; Portrait</span>
        </div>
      </div>
    </section>
  );
}
