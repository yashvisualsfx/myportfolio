import { useEffect, useState } from "react";
import "./Footer.css";

function formatTime() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

export function Footer() {
  const [time, setTime] = useState(formatTime);

  useEffect(() => {
    const id = setInterval(() => setTime(formatTime()), 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <span>Abhigyan Ojha &copy; 2026</span>
        <span className="site-footer__tagline">
          Designed &amp; developed with curiosity / caffeine / too many keyframes
        </span>
        <span className="site-footer__time">{time} IST</span>
      </div>
    </footer>
  );
}
