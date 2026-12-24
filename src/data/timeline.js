/**
 * Central intro-sequence timing (seconds from mount). Tuned to land the full
 * reveal around 7s. Every consumer reads from here so the cinematic beats
 * (preloader wipe, object emergence, copy reveal, nav) stay in sync.
 */
export const TIMELINE = {
  preloaderOutStart: 1.9,
  preloaderOutDuration: 0.9,
  emergeStart: 1.5,
  emergeDuration: 2.8,
  headline: 2.7,
  subtext: 3.9,
  cta: 4.7,
  nav: 5.5,
};

export const TIMELINE_REDUCED = {
  preloaderOutStart: 0.2,
  preloaderOutDuration: 0.3,
  emergeStart: 0,
  emergeDuration: 0.01,
  headline: 0.1,
  subtext: 0.2,
  cta: 0.3,
  nav: 0.35,
};
