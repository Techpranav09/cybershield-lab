/* =========================================================
   fx.js  ->  small effects shared by every page
   1. Cursor glow that follows the mouse
   2. Spotlight on panels
   3. Toasts, sound, navbar XP chip
   ========================================================= */
const FX = (() => {
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- cursor glow ---------- */
  const glow = document.createElement("div");
  glow.className = "cursor-glow";
  document.body.appendChild(glow);
  let raf = 0, mx = innerWidth / 2, my = innerHeight / 3;
  window.addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    if (!raf) raf = requestAnimationFrame(() => {
      glow.style.setProperty("--mx", mx + "px");
      glow.style.setProperty("--my", my + "px");
      raf = 0;
    });
    const sp = e.target.closest && e.target.closest(".spot");
    if (sp) {
      const r = sp.getBoundingClientRect();
      sp.style.setProperty("--px", e.clientX - r.left + "px");
      sp.style.setProperty("--py", e.clientY - r.top + "px");
    }
  }, { passive: true });

  /* ---------- toast ---------- */
  let wrap = null;
  function toast(html, type) {
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; document.body.appendChild(wrap); }
    const t = document.createElement("div");
    t.className = "toast" + (type === "bad" ? " bad" : "");
    t.innerHTML = html;
    wrap.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  /* ---------- sound ---------- */
  let sound = true;
  try { sound = localStorage.getItem("cybershield_sound") !== "off"; } catch (e) { /* ignore */ }
  let AC = null;
  function tone(f, d, type, v, when) {
    if (!sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
      const t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
      o.type = type || "square"; o.frequency.value = f;
      g.gain.setValueAtTime(v || .06, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02);
    } catch (e) { /* ignore */ }
  }
  const beep = (ok) => ok ? (tone(660, .1, "square", .05), tone(990, .16, "square", .05, .09)) : tone(150, .3, "sawtooth", .07);
  const fanfare = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .18, "triangle", .07, i * .1));
  function toggleSound() {
    sound = !sound;
    try { localStorage.setItem("cybershield_sound", sound ? "on" : "off"); } catch (e) { /* ignore */ }
    return sound;
  }

  /* ---------- navbar XP chip ---------- */
  function navXp() {
    const el = document.getElementById("navXp");
    if (!el || typeof Store === "undefined") return;
    const l = Store.level();
    el.textContent = "LVL " + l.level + " | " + Store.state.xp + " XP";
  }
  document.addEventListener("DOMContentLoaded", navXp);

  return { toast, beep, fanfare, toggleSound, isSound: () => sound, navXp, reduce };
})();
