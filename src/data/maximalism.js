import rekha from "./rekha.webp";
// Maximalism — the loud shelf. Two pieces; `comingSoon` below is what
// renders in the empty slot until the next one lands.
//
// Copy is written from what's visible in the artwork — correct any label that
// doesn't match how the piece was actually made.
export const maximalism = [
  {
    id: "01",
    slug: "nessa-barrett",
    title: "Nessa Barrett",
    titleAlt: "नेसा बरेट",
    category: "Maximalism",
    year: "2026",
    src: "/maximalism/nessa-barrett.webp",
    full: "/maximalism/nessa-barrett-full.webp",
    ratio: "3 / 4",
    accent: "#c0212b",
    body: [
      "A poster built on one rule: nothing gets to be quiet. The cut-out portrait is dropped into a field of oxblood Mughal ornament, then fenced in by a lotus border that repeats until it stops reading as decoration and starts reading as pressure.",
      "The face is edited, not retouched — a purple bar across the eyes, chrome poured over the lips, a halftone camera and a red-framed film still taped in at angles. The name is set twice, glossy red chrome over Devanagari, so the piece speaks in two scripts at once.",
      "Every layer sits on the same red, so depth has to come from texture and contrast instead of colour. Maximalism only holds together when the noise is arranged: each sticker here is placed to a grid you can't see.",
    ],
    meta: [
      { label: "Tools", value: "Photoshop, Illustrator" },
    ],
    tags: ["Collage", "Ornament", "Chrome Type", "Devanagari", "Print"],
  },
  {
    id: "02",
    slug: "rekha",
    title: "Rekha",
    titleAlt: "रेखा",
    category: "Maximalism",
    year: "2026",
    src: rekha,
    full: "/maximalism/Rekha.png",
    ratio: "3 / 4",
    accent: "#c0212b",
    body: [
      "A maximalist composition built on visual density - layer upon layer of ornamental elements without a single empty space. The sans-serif title 'रेखा' sits inside a sea of geometric patterns, chrome text, and hand-drawn flourishes.",
      "The piece experiments with Indian graphic design traditions, mixing traditional patterns with contemporary digital art techniques. Every element is placed with intention, creating visual pressure that holds the composition together.",
      "Chrome typography, glitched gradients, and repeating patterns create a hypnotic effect that draws the eye through the dense composition. The 'more coming soon' concept is built into the design itself.",
    ],
    meta: [
      { label: "Tools", value: "After Effects, Photoshop, Illustrator" },
    ],
    tags: ["Ornament", "Chrome Type", "Devanagari", "Glitch", "Pattern"],
  },
];

export const comingSoon = {
  eyebrow: "Slot 03",
  title: "More coming soon",
  body: "The next pieces in this series are still being layered. Check back — or ask to see what's on the desk right now.",
};
