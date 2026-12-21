/* =========================================================
   landing.js  ->  typing terminal + number counters
   ========================================================= */
(() => {
  /* ----- terminal typing ----- */
  const out = document.getElementById("termBody");
  const SCRIPT = [
    ["cmd", "> scan inbox --suspicious"],
    ["", "[*] reading 3 new emails ..."],
    ["bad", "[!] THREAT: alerts@bharatnational-secure.co"],
    ["", "    urgency: HIGH    greeting: generic"],
    ["cmd", "> inspect link --real-host"],
    ["", "    shown : Update KYC Now"],
    ["bad", "    real  : bharatnatl-kyc.verify-account.xyz"],
    ["cmd", "> verdict"],
    ["bad", "[X] PHISHING - domain mismatch + fake deadline"],
    ["cmd", "> block sender && report"],
    ["ok", "[OK] threat neutralised. You are safe."]
  ];
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function renderAll() { out.innerHTML = SCRIPT.map(([c, t]) => `<span class="${c}">${esc(t)}</span>`).join("\n"); }

  if (out) {
    if (reduce) renderAll();
    else {
      let line = 0, ch = 0, html = "";
      (function tick() {
        if (line >= SCRIPT.length) { setTimeout(() => { line = 0; ch = 0; html = ""; tick(); }, 3500); return; }
        const [c, t] = SCRIPT[line];
        ch++;
        out.innerHTML = html + `<span class="${c}">${esc(t.slice(0, ch))}</span><span class="caret"></span>`;
        if (ch >= t.length) { html += `<span class="${c}">${esc(t)}</span>\n`; line++; ch = 0; setTimeout(tick, 260); }
        else setTimeout(tick, c === "cmd" ? 38 : 14);
      })();
    }
  }

  /* ----- counters ----- */
  const counters = document.querySelectorAll("[data-count]");
  if (typeof CS !== "undefined") {
    const map = { 0: CS.TOTAL, 1: Object.keys(CS.MODULES).length, 2: CS.BADGES.length };
    counters.forEach((el, i) => { if (map[i] != null) el.dataset.count = map[i]; });
  }
  counters.forEach((el) => {
    const end = Number(el.dataset.count);
    if (reduce) { el.textContent = end; return; }
    const t0 = performance.now(), dur = 1200;
    (function step(t) {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  });
})();
