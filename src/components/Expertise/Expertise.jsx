import { useState } from "react";
import { motion } from "motion/react";
import { GlowCard } from "../ui/spotlight-card";
import { expertise } from "../../data/expertise";
import { scrollToId } from "../../hooks/scrollTo";
import "./Expertise.css";

export function Expertise({ reducedMotion }) {
  const [active, setActive] = useState(null);

  return (
    <section className="expertise">
      <div className="container">
        <div className="section-heading expertise__heading">
          <motion.h2
            initial={reducedMotion ? undefined : { y: "100%" }}
            whileInView={reducedMotion ? undefined : { y: "0%" }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: "clip" }}
          >
            Expertise
          </motion.h2>
          <span className="eyebrow">Disciplines &amp; Tools</span>
        </div>

        <ul className="expertise__grid" onMouseLeave={() => setActive(null)}>
          {expertise.map((item, i) => (
            <motion.li
              key={item.id}
              className={`expertise__cell ${active === i ? "is-active" : ""} ${active !== null && active !== i ? "is-dim" : ""}`}
              onMouseEnter={() => setActive(i)}
              initial={reducedMotion ? undefined : { opacity: 0, y: 24 }}
              whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
            >
              <GlowCard
                as="button"
                type="button"
                glowColor="gold"
                customSize
                className="expertise__card"
                data-cursor="view"
                onClick={() => scrollToId(item.target)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              >
                <span className="expertise__media" aria-hidden="true">
                  <img src={item.image} alt="" loading="lazy" decoding="async" />
                </span>

                <span className="expertise__card-top">
                  <span className="expertise__index">{item.id}</span>
                  <span className="expertise__arrow" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </span>

                <span className="expertise__card-body">
                  <span className="expertise__title">{item.title}</span>
                  <span className="expertise__note">{item.note}</span>
                </span>
              </GlowCard>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
