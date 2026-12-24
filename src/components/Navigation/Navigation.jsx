import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "motion/react";
import { scrollToId } from "../../hooks/scrollTo";
import { useTheme } from "../../context/ThemeContext";
import "./Navigation.css";

const LINKS = [
  { label: "Index", id: "hero" },
  { label: "Work", id: "work" },
  { label: "About", id: "about" },
  { label: "Contact", id: "contact" },
];

export function Navigation({ revealDelay, reducedMotion }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { scrollY } = useScroll();
  const triggerRef = useRef(null);
  const firstLinkRef = useRef(null);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 40);
  });

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (menuOpen) {
      firstLinkRef.current?.focus();
    } else if (wasOpenRef.current) {
      triggerRef.current?.focus();
    }
    wasOpenRef.current = menuOpen;
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    function handleKeyDown(e) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  function handleNavClick(id) {
    setMenuOpen(false);
    scrollToId(id);
  }

  return (
    <>
      <motion.header
        className={`nav ${scrolled ? "nav--scrolled" : ""}`}
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: revealDelay, duration: reducedMotion ? 0.3 : 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="nav__inner container">
          <a href="#hero" className="nav__mark" onClick={(e) => { e.preventDefault(); handleNavClick("hero"); }}>
            ABHIGYAN&thinsp;OJHA
          </a>

          <nav className="nav__links" aria-label="Primary">
            {LINKS.map((link) => (
              <button key={link.id} className="nav__link" onClick={() => handleNavClick(link.id)}>
                {link.label}
              </button>
            ))}
          </nav>

          <div className="nav__actions">
            <div className="nav__status">
              <span className="nav__dot" aria-hidden="true" />
              Available for selected projects
            </div>

            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>

          <div id="nav-search" />

          <button
            ref={triggerRef}
            className={`nav__trigger ${menuOpen ? "is-open" : ""}`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            <span />
            <span />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="mobile-menu__list">
              {LINKS.map((link, i) => (
                <motion.li
                  key={link.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <button ref={i === 0 ? firstLinkRef : undefined} onClick={() => handleNavClick(link.id)}>
                    {link.label}
                  </button>
                </motion.li>
              ))}
            </ul>
            <div className="mobile-menu__footer">
              <span className="mobile-menu__status">
                <span className="nav__dot" aria-hidden="true" />
                Available for selected projects
              </span>
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === "dark";
  return (
    <button
      className="nav__theme"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        onToggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="4" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M10 1.5v2M10 16.5v2M18.5 10h-2M3.5 10h-2M15.6 4.4l-1.4 1.4M5.8 14.2l-1.4 1.4M15.6 15.6l-1.4-1.4M5.8 5.8L4.4 4.4"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M17 11.5A7.5 7.5 0 0 1 8.5 3a7.5 7.5 0 1 0 8.5 8.5Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  );
}
