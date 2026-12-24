import "./fx.css";
const $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const el = (tag, cls, parent = document.body) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls }));

function canvas(cls, ms, draw) {
  const c = el("canvas", cls), x = c.getContext("2d");
  c.width = innerWidth; c.height = innerHeight;
  const t0 = performance.now();
  requestAnimationFrame(function f(t) {
    const p = Math.min((t - t0) / ms, 1);
    draw(x, p, c);
    p < 1 ? requestAnimationFrame(f) : c.remove();
  });
}

const matrix = () => canvas("fx-layer", 1700, (x, p, c) => {
  x.clearRect(0, 0, c.width, c.height);
  c.style.opacity = 1 - p * p;
  x.fillStyle = "#060807"; x.fillRect(0, p * c.height * 1.3, c.width, c.height);
  x.font = "14px monospace"; x.fillStyle = "#5dff9b";
  for (let i = 0; i < c.width; i += 18)
    for (let k = 0; k < 12; k++) x.fillText(String.fromCharCode(0x30a0 + ((Math.random() * 90) | 0)), i, p * c.height * 1.4 - k * 16 + ((i * 37) % 200) - 100);
});

// Floral scramble: only swaps single text nodes, so React markup stays intact.
const busy = new WeakSet();
function scramble(node) {
  if (busy.has(node)) return;
  busy.add(node);
  setTimeout(() => busy.delete(node), 1600);
  const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  for (let t; (t = walk.nextNode()); ) {
    const node_ = t, final = t.nodeValue, t0 = performance.now();
    requestAnimationFrame(function f(now) {
      const done = ((now - t0) / 1400) * final.length;
      node_.nodeValue = [...final].map((ch, i) => (i < done || ch === " " ? ch : "✿❀✾❁✽"[(Math.random() * 5) | 0])).join("");
      if (done < final.length) requestAnimationFrame(f);
    });
  }
}

export function initFx() {
  const sky = el("div", "fx-sunset"), pour = el("div", "fx-pour");

  // Vector trace: a pen draws a path down the right edge as you scroll.
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "fx-trace"); svg.setAttribute("viewBox", "0 0 40 400"); svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = '<path d="M20 5C40 60 0 100 20 150S40 250 20 290 4 360 20 395"/>' +
    [[20, 5], [20, 150], [20, 290], [20, 395]].map(([x, y]) => `<rect x="${x - 3}" y="${y - 3}" width="6" height="6"/>`).join("") + '<circle r="5"/>';
  document.body.appendChild(svg);
  const path = svg.querySelector("path"), pen = svg.querySelector("circle"), L = path.getTotalLength();
  path.style.strokeDasharray = L;

  // Search expand
  const search = el("div", "fx-search");
  search.innerHTML = '<input aria-label="Jump to a section" placeholder="work, posters, thumbnails, about, contact" list="fx-list"><datalist id="fx-list"><option value="work"><option value="posters"><option value="thumbnails"><option value="about"><option value="contact"></datalist><button type="button" aria-label="Search">⌕</button>';
  const input = search.querySelector("input");
  search.querySelector("button").onclick = () => { if (search.classList.toggle("open")) input.focus(); };
  input.onchange = () => {
    const q = input.value.trim().toLowerCase();
    const hit = q && $$("main section").find((s) => `${s.id} ${s.className}`.toLowerCase().includes(q === "work" ? "showcase" : q));
    (hit || document.getElementById(q))?.scrollIntoView();
    search.classList.remove("open"); input.value = "";
  };

  // Liquid heart
  const heart = el("button", "fx-heart");
  heart.type = "button"; heart.setAttribute("aria-label", "Like this portfolio"); heart.setAttribute("aria-pressed", "false");
  heart.innerHTML = "<span>♥</span>";
  heart.onclick = () => heart.setAttribute("aria-pressed", heart.getAttribute("aria-pressed") !== "true");

  let last = scrollY, vel = 0;
  (function frame() {
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
    sky.style.opacity = 0.03 + p * (document.documentElement.dataset.theme === "dark" ? 0.05 : 0.12);
    sky.style.backgroundPosition = `0 ${p * 100}%`;
    pour.style.transform = `scaleY(${p})`;
    path.style.strokeDashoffset = L * (1 - p);
    const pt = path.getPointAtLength(L * p);
    pen.setAttribute("cx", pt.x); pen.setAttribute("cy", pt.y);
    vel += (scrollY - last - vel) * 0.1; last = scrollY;
    if (!calm) document.documentElement.style.setProperty("--tilt", `${Math.max(-6, Math.min(6, vel * 0.15))}deg`);
    requestAnimationFrame(frame);
  })();

  // Skeleton handoff + floral scramble, including content React adds later
  const seen = new WeakSet();
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); if (!calm) scramble(e.target); } }));
  const scan = () => {
    const slot = document.getElementById("nav-search");
    if (slot && !slot.contains(search)) slot.appendChild(search);
    $$("main h2, main h3").forEach((h) => { if (!seen.has(h)) { seen.add(h); io.observe(h); } });
    $$("main img").forEach((m) => {
      if (seen.has(m) || m.complete) return;
      seen.add(m); m.classList.add("fx-skeleton");
      const done = () => m.classList.remove("fx-skeleton");
      m.addEventListener("load", done); m.addEventListener("error", done);
    });
  };
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });

  if (!calm) addEventListener("pointerover", (e) => {
    const h = e.target.closest?.("main h2, main h3");
    if (h && !h.contains(e.relatedTarget)) scramble(h);
  });

  // Magnetic buttons (mouse) and hover pull (mouse or finger)
  const pull = ".hero__cta button, .contact__form button, .nav__theme, .project-row__heading, .posters__item";
  let held;
  const release = () => { if (held) held.style.translate = ""; held = null; };
  addEventListener("pointermove", (e) => {
    const t = e.target.closest?.(pull);
    if (t !== held) release();
    if (!t || calm) return;
    held = t;
    const r = t.getBoundingClientRect(), k = fine ? 0.15 : 0.08;
    t.style.translate = `${(e.clientX - r.x - r.width / 2) * k}px ${(e.clientY - r.y - r.height / 2) * k}px`;
  }, { passive: true });
  addEventListener("pointerup", release); addEventListener("pointercancel", release);

  // Dark matrix on theme switch
  addEventListener("click", (e) => {
    if (e.target.closest(".nav__theme")) return void (calm || matrix());
  }, true);

  // Hold to confirm, then button-to-progress (keyboard Enter sends directly)
  let timer, armed;
  const btnOf = (e) => e.target.closest?.('.contact__form button[type="submit"]');
  addEventListener("pointerdown", (e) => {
    const b = btnOf(e);
    if (!b) return;
    b.classList.add("fx-holding");
    timer = setTimeout(() => { armed = true; b.form.requestSubmit(); armed = false; b.classList.add("fx-sent"); setTimeout(() => b.classList.remove("fx-holding", "fx-sent"), 1200); }, 900);
  });
  const cancel = () => { clearTimeout(timer); $$(".fx-holding:not(.fx-sent)").forEach((b) => b.classList.remove("fx-holding")); };
  addEventListener("pointerup", cancel); addEventListener("pointercancel", cancel);
  addEventListener("click", (e) => { if (btnOf(e) && e.detail > 0 && !armed) e.preventDefault(); }, true);
}
