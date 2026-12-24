import habits from "../components/Thumbnails/japanese-habits.webp";
import face from "../components/Thumbnails/fix-your-face.webp";
// Bento layout hints for the 12-track grid in Posters.css.
//
// `ratio` is each file's TRUE aspect — tiles are never stretched, so the work
// is shown uncropped. `span` is chosen so rows land close to a shared height:
// a 12-track row of three 3/4 tiles (span 4) is exactly even, and 5+7 or 8+4
// pairings come within a few percent. Spans also have to survive filtering,
// so each category's items pack into full rows on their own.
export const posters = [
  {
    id: "01",
    slug: "nike-ad",
    title: "Nike",
    category: "Advertisement",
    src: "/posters/nike-ad.webp",
    span: 5,
    ratio: "1 / 1",
  },
  {
    id: "02",
    slug: "earpod-ad",
    title: "Earpods",
    category: "Advertisement",
    src: "/posters/earpod-ad.webp",
    span: 7,
    ratio: "4 / 3",
  },
  {
    id: "03",
    slug: "wildcraft-ad",
    title: "Wildcraft",
    category: "Advertisement",
    src: "/posters/wildcraft-ad.webp",
    span: 4,
    ratio: "3 / 4",
  },
  {
    id: "04",
    slug: "mustang-cobra",
    title: "Mustang Cobra",
    category: "Poster",
    src: "/posters/mustang-cobra.webp",
    span: 4,
    ratio: "3 / 4",
  },
  {
    id: "05",
    slug: "mustang-ii",
    title: "Mustang II",
    category: "Poster",
    src: "/posters/mustang-ii.webp",
    span: 4,
    ratio: "3 / 4",
  },
  {
    id: "06",
    slug: "titanic-poster",
    title: "Titanic",
    category: "Poster",
    src: "/posters/titanic-poster.webp",
    span: 4,
    ratio: "3 / 4",
  },
  {
    id: "07",
    slug: "lv-watch",
    title: "LV Watch",
    category: "Poster",
    src: "/posters/lv-watch.webp",
    span: 8,
    ratio: "4 / 3",
  },
  {
    id: "08",
    slug: "birthday-invitation",
    title: "Birthday Invitation",
    category: "Poster",
    src: "/posters/birthday-invitation.webp",
    span: 4,
    ratio: "993 / 1400",
  },
  { id: "09", slug: "japanese-habits", title: "Japanese Habits", category: "Thumbnail", src: habits, span: 6, ratio: "1672 / 941" },
  { id: "10", slug: "fix-your-face", title: "Fix Your Face", category: "Thumbnail", src: face, span: 6, ratio: "1672 / 941" },
];

export const posterFilters = [
  { key: "all", label: "All", match: () => true },
  { key: "ads", label: "Advertisements", match: (p) => p.category === "Advertisement" },
  { key: "print", label: "Posters", match: (p) => p.category === "Poster" },
  { key: "thumbs", label: "Thumbnails", match: (p) => p.category === "Thumbnail" },
];
