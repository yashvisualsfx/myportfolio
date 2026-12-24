import { useEffect, useState } from "react";
import { Preloader } from "./components/Preloader/Preloader";
import { Navigation } from "./components/Navigation/Navigation";
import { CustomCursor } from "./components/Cursor/CustomCursor";
import { CursorAvatar } from "./components/CursorAvatar/CursorAvatar";
import { ScrollProgress } from "./components/ScrollProgress/ScrollProgress";
import { Hero } from "./components/Hero/Hero";
import { ProjectShowcase } from "./components/ProjectShowcase/ProjectShowcase";
import { Posters } from "./components/Posters/Posters";
import { Thumbnails } from "./components/Thumbnails/Thumbnails";
import { Maximalism } from "./components/Maximalism/Maximalism";
import { Expertise } from "./components/Expertise/Expertise";
import { ScrollBreak } from "./components/ScrollBreak/ScrollBreak";
import { About } from "./components/About/About";
import { Marquee } from "./components/Marquee/Marquee";
import { Process } from "./components/Process/Process";
import { Contact } from "./components/Contact/Contact";
import { Footer } from "./components/Footer/Footer";
import { useDeviceCapabilities } from "./hooks/useDeviceCapabilities";
import { useLenis } from "./hooks/useLenis";
import { TIMELINE, TIMELINE_REDUCED } from "./data/timeline";

export default function App() {
  const { isTouch, isMobile, prefersReducedMotion, dpr } = useDeviceCapabilities();
  const [showPreloader, setShowPreloader] = useState(true);

  useLenis(!isTouch);

  const timeline = prefersReducedMotion ? TIMELINE_REDUCED : TIMELINE;

  useEffect(() => {
    const hideAt = (timeline.preloaderOutStart + timeline.preloaderOutDuration + 0.1) * 1000;
    const id = setTimeout(() => setShowPreloader(false), hideAt);
    return () => clearTimeout(id);
  }, [timeline]);

  useEffect(() => {
    document.body.classList.toggle("has-custom-cursor", !isTouch);
  }, [isTouch]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <CustomCursor enabled={!isTouch} />
      <CursorAvatar enabled={!isTouch && !prefersReducedMotion} />
      <ScrollProgress />
      <Navigation revealDelay={timeline.nav} reducedMotion={prefersReducedMotion} />

      {showPreloader && <Preloader timeline={timeline} reducedMotion={prefersReducedMotion} />}

      <main id="main">
        <Hero timeline={timeline} reducedMotion={prefersReducedMotion} isMobile={isMobile} dpr={[1, dpr]} />
        <ProjectShowcase reducedMotion={prefersReducedMotion} />
        <Posters reducedMotion={prefersReducedMotion} />
        <Maximalism reducedMotion={prefersReducedMotion} />
        <Thumbnails />
        <Expertise reducedMotion={prefersReducedMotion} />
        <ScrollBreak reducedMotion={prefersReducedMotion} />
        <About reducedMotion={prefersReducedMotion} />
        <Marquee reducedMotion={prefersReducedMotion} />
        <Process reducedMotion={prefersReducedMotion} />
        <Contact reducedMotion={prefersReducedMotion} isMobile={isMobile} />
      </main>

      <Footer />

      <div className="grain-overlay" />
    </>
  );
}
