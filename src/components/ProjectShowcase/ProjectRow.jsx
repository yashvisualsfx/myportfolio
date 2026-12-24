import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

let currentlyPlayingVideo = null;

function handleVideoPlay(e) {
  const video = e.currentTarget;
  if (currentlyPlayingVideo && currentlyPlayingVideo !== video) {
    currentlyPlayingVideo.pause();
  }
  currentlyPlayingVideo = video;
}

export function ProjectRow({ project, index, onEnter, reducedMotion }) {
  const ref = useRef(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.12, 1, 1.06]);
  const titleY = useTransform(scrollYProgress, [0, 1], [40, -40]);

  function handlePointerMove(e) {
    const el = ref.current;
    if (!el || reducedMotion) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--tilt-x", `${py * -4}deg`);
    el.style.setProperty("--tilt-y", `${px * 6}deg`);
  }
  function handlePointerLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
  }

  return (
    <motion.article
      ref={ref}
      className="project-row"
      onViewportEnter={() => onEnter(index)}
      viewport={{ amount: 0.5 }}
    >
      {/* a plain div, not an <a> — a native <video controls> can't legally
          nest inside interactive content like a link */}
      <div
        className="project-row__link"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <motion.div
          className="project-row__cover"
          style={{ "--project-accent": project.color, "--cover-ratio": project.aspect }}
          initial={reducedMotion ? undefined : { clipPath: "inset(4% 4% 4% 4% round 4px)", opacity: 0 }}
          whileInView={reducedMotion ? undefined : { clipPath: "inset(0% 0% 0% 0% round 4px)", opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.div className="project-row__cover-inner" style={reducedMotion ? undefined : { scale }}>
            <video
              className="project-row__cover-video"
              src={project.video}
              poster={project.poster}
              controls
              playsInline
              preload="metadata"
              onPlay={handleVideoPlay}
            />
          </motion.div>
        </motion.div>

        <div className="project-row__info">
          <div className="project-row__heading">
            <span className="eyebrow">
              Project {project.id} &middot; {project.category} &middot; {project.year}
            </span>
            <motion.h3 className="project-row__title" style={reducedMotion ? undefined : { y: titleY }}>
              {project.title}
            </motion.h3>
          </div>

          <dl className="project-row__meta">
            <div>
              <dt>Role</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>Tools</dt>
              <dd>{project.tools}</dd>
            </div>
            <div>
              <dt>Year</dt>
              <dd>{project.year}</dd>
            </div>
          </dl>
        </div>
      </div>
    </motion.article>
  );
}
