import { useEffect } from "react";
import "./spotlight-card.css";

/**
 * GlowCard — a card whose border and backdrop carry a spotlight that tracks
 * the pointer. Hue is derived from the pointer's horizontal position, so each
 * card shifts through a slice of the colour wheel as the cursor crosses the
 * viewport.
 *
 * Props
 *   glowColor   'blue' | 'purple' | 'green' | 'red' | 'orange' | 'gold'
 *   size        'sm' | 'md' | 'lg'   — ignored when customSize is true
 *   width/height  number (px) or CSS length — applied inline
 *   customSize  drop the preset size + 3/4 aspect so className/width/height rule
 *   as          element/component to render as — e.g. "button" for a card that
 *               is itself the click target (keeps the markup valid)
 *   ...rest     spread onto the card element (data-*, aria-*, handlers)
 */

const glowColorMap = {
  blue: { base: 220, spread: 200 },
  purple: { base: 280, spread: 300 },
  green: { base: 120, spread: 200 },
  red: { base: 0, spread: 200 },
  orange: { base: 30, spread: 200 },
  // tuned to the site's --color-accent (#c9a876) — a narrow spread keeps the
  // glow inside the warm gold range instead of sweeping the whole wheel
  gold: { base: 28, spread: 24 },
};

const sizeClassMap = {
  sm: "glow-card--sm",
  md: "glow-card--md",
  lg: "glow-card--lg",
};

/* ------------------------------------------------------------------
   One pointer listener for every card on the page. The spotlight is
   positioned in viewport coordinates (the gradient is background-attachment:
   fixed), so the vars can live on :root and inherit down — no need for each
   instance to bind its own listener and write its own copy of the values.
   ------------------------------------------------------------------ */
let subscribers = 0;
let frame = 0;
let pending = null;

function flush() {
  frame = 0;
  if (!pending) return;
  const { x, y } = pending;
  const root = document.documentElement.style;
  root.setProperty("--x", x.toFixed(2));
  root.setProperty("--xp", (x / window.innerWidth).toFixed(2));
  root.setProperty("--y", y.toFixed(2));
  root.setProperty("--yp", (y / window.innerHeight).toFixed(2));
}

function onPointerMove(e) {
  pending = { x: e.clientX, y: e.clientY };
  if (!frame) frame = requestAnimationFrame(flush);
}

function parkSpotlight() {
  pending = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  flush();
}

function subscribePointer() {
  // No hovering pointer (touch) or reduced motion: light the cards once from
  // the centre and leave them be. The stylesheet swaps in a static wash for
  // coarse pointers, since a spotlight parked at 0,0 reads as a bug.
  const tracks =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!tracks) {
    parkSpotlight();
    return () => {};
  }

  if (subscribers === 0) document.addEventListener("pointermove", onPointerMove, { passive: true });
  subscribers += 1;

  return () => {
    subscribers -= 1;
    if (subscribers > 0) return;
    document.removeEventListener("pointermove", onPointerMove);
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  };
}

export function GlowCard({
  as: Tag = "div",
  children,
  className = "",
  glowColor = "blue",
  size = "md",
  width,
  height,
  customSize = false,
  ...rest
}) {
  useEffect(() => subscribePointer(), []);

  const { base, spread } = glowColorMap[glowColor] ?? glowColorMap.blue;

  const style = {
    "--base": base,
    "--spread": spread,
  };
  if (width !== undefined) style.width = typeof width === "number" ? `${width}px` : width;
  if (height !== undefined) style.height = typeof height === "number" ? `${height}px` : height;

  const classes = [
    "glow-card",
    customSize ? "" : sizeClassMap[size] ?? sizeClassMap.md,
    customSize ? "" : "glow-card--aspect",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag data-glow style={style} className={classes} {...rest}>
      <span data-glow />
      {children}
    </Tag>
  );
}
