// Site-wide behaviour: scroll reveals, theme switching, copy buttons.

const root = document.documentElement;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Scroll reveal ---------- */
const revealIO = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        revealIO.unobserve(e.target);
      }
    }
  },
  { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
);
document.querySelectorAll(".reveal").forEach((el) => revealIO.observe(el));

/* Elements with [data-inview] get .in-view while visible, so looping
   animations only run on screen. */
const viewIO = new IntersectionObserver((entries) => {
  for (const e of entries) e.target.classList.toggle("in-view", e.isIntersecting);
});
document.querySelectorAll("[data-inview]").forEach((el) => viewIO.observe(el));

/* ---------- Theme ---------- */
export type ThemePref = "system" | "light" | "dark";
const systemDark = matchMedia("(prefers-color-scheme: dark)");

export function applyTheme(pref: ThemePref) {
  const dark = pref === "dark" || (pref === "system" && systemDark.matches);
  const swap = () => {
    root.dataset.theme = dark ? "dark" : "light";
    root.dataset.themePref = pref;
  };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !reduceMotion.matches) doc.startViewTransition(swap);
  else swap();
  try {
    if (pref === "system") localStorage.removeItem("peafowl-theme");
    else localStorage.setItem("peafowl-theme", pref);
  } catch {}
  document.dispatchEvent(new CustomEvent("themechange", { detail: pref }));
}

export function cycleTheme() {
  const order: ThemePref[] = ["system", "light", "dark"];
  const current = (root.dataset.themePref as ThemePref) || "system";
  applyTheme(order[(order.indexOf(current) + 1) % order.length]);
}

systemDark.addEventListener("change", () => {
  if ((root.dataset.themePref || "system") === "system") applyTheme("system");
});

document.addEventListener("click", (ev) => {
  const t = (ev.target as Element).closest<HTMLElement>("[data-theme-toggle]");
  if (t) cycleTheme();
});

/* ---------- Copy buttons: <button data-copy="text"> ---------- */
document.addEventListener("click", async (ev) => {
  const btn = (ev.target as Element).closest<HTMLButtonElement>("[data-copy]");
  if (!btn) return;
  const text = btn.dataset.copy ?? "";
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    document.body.append(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  btn.classList.add("copied");
  const label = btn.querySelector("[data-copy-label]");
  const before = label?.textContent;
  if (label) label.textContent = "Copied";
  setTimeout(() => {
    btn.classList.remove("copied");
    if (label && before) label.textContent = before;
  }, 1800);
});

/* ---------- Mascot eyes follow the pointer ---------- */
const mascots = [...document.querySelectorAll<SVGSVGElement>("[data-mascot]")];
if (mascots.length && matchMedia("(pointer: fine)").matches) {
  let raf = 0;
  let px = 0;
  let py = 0;
  const update = () => {
    raf = 0;
    if (reduceMotion.matches) return;
    for (const m of mascots) {
      const r = m.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      // Eyes sit about 44% down the drawing.
      const dx = px - (r.left + r.width / 2);
      const dy = py - (r.top + r.height * 0.44);
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(d / 120, 1) * 7;
      m.style.setProperty("--look-x", `${((dx / d) * reach).toFixed(2)}px`);
      m.style.setProperty("--look-y", `${((dy / d) * reach * 0.8).toFixed(2)}px`);
    }
  };
  addEventListener(
    "pointermove",
    (e) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(update);
    },
    { passive: true },
  );
}
