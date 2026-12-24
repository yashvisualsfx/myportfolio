import "./Thumbnails.css";
import habits from "./japanese-habits.webp";
import face from "./fix-your-face.webp";

const ITEMS = [
  { src: habits, title: "Japanese Habits" },
  { src: face, title: "Fix Your Face" },
];

export function Thumbnails() {
  return (
    <section id="thumbnails" className="thumbs container">
      <h2 className="thumbs__title">Thumbnails</h2>
      <div className="thumbs__grid">
        {ITEMS.map((t) => (
          <figure key={t.src}>
            <a href={t.src} target="_blank" rel="noreferrer">
              <img src={t.src} alt={`${t.title} thumbnail`} width="1672" height="941" loading="lazy" />
            </a>
            <figcaption>{t.title}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
