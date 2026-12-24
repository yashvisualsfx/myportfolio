import { lenisRef } from "./useLenis";

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisRef.current) lenisRef.current.scrollTo(el);
  else el.scrollIntoView({ behavior: "smooth" });
}
