import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import "./ScrollBreak.css";

const WORDS = ["Every", "project", "starts", "as", "noise.", "We", "cut", "until", "it's", "exact."];

export function ScrollBreak({ reducedMotion }) {
  const wrapperRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end end"],
  });

  if (reducedMotion) {
    return (
      <section className="scroll-break scroll-break--static">
        <p className="scroll-break__line eyebrow">Every project starts as noise. We cut until it&rsquo;s exact.</p>
      </section>
    );
  }

  return (
    <section className="scroll-break" ref={wrapperRef}>
      <div className="scroll-break__sticky">
        <p className="scroll-break__text">
          {WORDS.map((word, i) => (
            <Word key={i} word={word} index={i} total={WORDS.length} progress={scrollYProgress} />
          ))}
        </p>
      </div>
    </section>
  );
}

function Word({ word, index, total, progress }) {
  const start = index / total;
  const end = start + 1 / total;
  const opacity = useTransform(progress, [start, start + (end - start) * 0.6, end], [0.12, 1, 1]);
  const y = useTransform(progress, [start, end], [18, 0]);

  return (
    <motion.span className="scroll-break__word" style={{ opacity, y }}>
      {word}
    </motion.span>
  );
}
