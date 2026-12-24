import { Suspense, lazy, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import "./Contact.css";

const ContactScene = lazy(() => import("../../three/ContactScene").then((m) => ({ default: m.ContactScene })));

const WHATSAPP_NUMBER = "918810841883";
const WHATSAPP_DEFAULT_MESSAGE = "Hi, I found your portfolio and I'd like to talk about a project.";

const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/yashvisuals.fx/", Icon: InstagramIcon },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/abhigyanojha1507/", Icon: LinkedInIcon },
  {
    label: "WhatsApp",
    href: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_DEFAULT_MESSAGE)}`,
    Icon: WhatsAppIcon,
  },
];

export function Contact({ reducedMotion, isMobile }) {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { amount: 0.2, once: true });
  const btnRef = useRef(null);
  const [magnet, setMagnet] = useState({ x: 0, y: 0 });
  const [form, setForm] = useState({ name: "", message: "" });

  function handleMove(e) {
    const el = btnRef.current;
    if (!el || reducedMotion) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    setMagnet({ x: relX * 0.3, y: relY * 0.4 });
  }

  function handleInputFocus(e) {
    e.target.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const text = `Hi, I'm ${form.name.trim() || "someone"} — found your portfolio.\n\n${form.message.trim()}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <section id="contact" className="contact" ref={sectionRef}>
      {!reducedMotion && isInView && (
        <div className="contact__scene" aria-hidden="true">
          <Suspense fallback={null}>
            <ContactScene quality={isMobile ? "low" : "high"} />
          </Suspense>
        </div>
      )}

      <div className="container contact__content">
        <motion.h2
          className="contact__headline"
          initial={reducedMotion ? undefined : { opacity: 0, y: 40 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          Let&rsquo;s
          <br />
          make something
          <br />
          unforgettable.
        </motion.h2>

        <form className="contact__form" onSubmit={handleSubmit}>
          <p className="eyebrow contact__form-label">Tell me what you need done</p>
          <input
            className="contact__input"
            type="text"
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            onFocus={handleInputFocus}
            required
          />
          <textarea
            className="contact__input contact__textarea"
            placeholder="What do you need help with?"
            rows={4}
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            onFocus={handleInputFocus}
            required
          />
          <motion.button
            ref={btnRef}
            type="submit"
            className="contact__cta"
            data-cursor="open"
            onPointerMove={handleMove}
            onPointerLeave={() => setMagnet({ x: 0, y: 0 })}
            animate={{ x: magnet.x, y: magnet.y }}
            transition={{ type: "spring", stiffness: 150, damping: 12, mass: 0.4 }}
          >
            Send Enquiry
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.button>
        </form>

        <ul className="contact__socials">
          {SOCIALS.map(({ label, href, Icon }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noreferrer" aria-label={label}>
                <Icon />
                <span className="eyebrow">{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function InstagramIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="7.2" cy="7.6" r="1.15" fill="currentColor" />
      <path d="M7.2 10.8v6.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M10.6 17v-4.1c0-1.2.9-2.1 2-2.1s1.9.9 1.9 2.1V17"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M10.6 10.8V17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5c-4.7 0-8.5 3.8-8.5 8.5 0 1.5.4 2.9 1.1 4.1L3.5 20.5l4.5-1.1c1.2.6 2.6 1 4 1 4.7 0 8.5-3.8 8.5-8.5s-3.8-8.4-8.5-8.4Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M9 8.6c.2-.5.4-.5.7-.5h.5c.2 0 .4 0 .6.4.2.5.7 1.6.7 1.7.1.1.1.3 0 .4-.1.2-.1.3-.3.4-.1.2-.3.3-.4.5-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.5 1.5.2.1.4.1.5-.1.2-.2.6-.7.8-.9.2-.2.3-.2.5-.1l1.6.8c.2.1.4.2.4.3.1.2.1.9-.2 1.4-.3.6-1.5 1.1-2 1.1-.6.1-1.1.1-2.4-.5-2-.9-3.3-2.9-3.4-3-.1-.1-.9-1.2-.9-2.3 0-1.1.6-1.6.8-1.9Z"
        fill="currentColor"
      />
    </svg>
  );
}
