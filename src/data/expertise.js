import habits from "../components/Thumbnails/japanese-habits.webp";
// `image` is a still from the matching work already in /public; `target` is
// the section id the card scrolls to (see Expertise.jsx / scrollToId).
export const expertise = [
  {
    id: "01",
    title: "Video Editing",
    note: "Narrative pacing, color, sound design",
    image: "/videos/client-sessions-poster.jpg",
    imageAlt: "Still from the Client Sessions edit",
    target: "work",
  },
  {
    id: "02",
    title: "Motion Graphics",
    note: "Kinetic type, 2D/3D animation",
    image: "/videos/screen-time-poster.jpg",
    imageAlt: "Still from the Screen Time motion edit",
    target: "work",
  },
  {
    id: "03",
    title: "Graphic Design",
    note: "Identity systems, art direction",
    image: "/posters/nike-ad.webp",
    imageAlt: "Nike advertisement poster",
    target: "posters",
  },
  {
    id: "04",
    title: "UI / UX",
    note: "Interfaces, prototyping, systems",
    image: "/posters/lv-watch.webp",
    imageAlt: "LV Watch layout study",
    target: "posters",
  },
  {
    id: "05",
    title: "SaaS Explainers",
    note: "Product storytelling, motion scripts",
    image: "/videos/price-of-vision-poster.jpg",
    imageAlt: "Still from the Price of Vision SaaS explainer",
    target: "work",
  },
  {
    id: "06",
    title: "Thumbnails",
    note: "Click-worthy covers, layout, type",
    image: habits,
    imageAlt: "Japanese Habits thumbnail",
    target: "thumbnails",
  },
];

export const process = [
  { id: "01", title: "Think", note: "Discovery, positioning, concept" },
  { id: "02", title: "Design", note: "Direction, systems, prototypes" },
  { id: "03", title: "Break", note: "Stress-test, experiment, discard" },
  { id: "04", title: "Refine", note: "Polish, detail, motion pass" },
  { id: "05", title: "Ship", note: "Build, launch, measure" },
];
