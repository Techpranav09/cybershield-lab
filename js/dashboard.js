/* =========================================================
   dashboard.js  ->  draws stats from Store (localStorage)
   ========================================================= */
(() => {
  const root = document.getElementById("dash");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let armed = false;

  function ago(ts) {
    const m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return "just now";
    if (m < 60) return m + " min ago";
    const h = Math.round(m / 60);
    if (h < 24) return h + " hr ago";
    return Math.round(h / 24) + " days ago";
  }

  function stats() {
    const s = Store.state, res = Object.values(s.results);
    const attempted = res.length;
    const correctNow = res.filter((r) => r.correct).length;
    const timed = res.filter((r) => r.module !== "pass" && r.ms);
    const avgMs = timed.length ? timed.reduce((a, r) => a + r.ms, 0) / timed.length : 0;
    const perMod = Object.values(CS.MODULES).map((m) => {
      const mine = res.filter((r) => r.module === m.id);
      const ok = mine.filter((r) => r.correct).length;
      return { m, done: Store.solved(m.id), total: m.items.length, tried: mine.length, acc: mine.length ? Math.round((ok / mine.length) * 100) : null };
    });
    return { s, attempted, accuracy: attempted ? Math.round((correctNow / attempted) * 100) : 0, avgMs, perMod };
  }

  function chart(rounds) {
    const pts = rounds.slice(-10).map((r) => Math.round((r.correct / r.total) * 100));
    if (pts.length < 2) return `<p class="empty">Play at least 2 rounds to see your accuracy trend.</p>`;
    const W = 520, H = 190, L = 34, R = 12, T = 12, B = 26, iw = W - L - R, ih = H - T - B;
    const x = (i) => L + (i / (pts.length - 1)) * iw, y = (v) => T + ih - (v / 100) * ih;
    const line = pts.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
    const area = line + ` L${x(pts.length - 1).toFixed(1)} ${T + ih} L${L} ${T + ih} Z`;
    const grid = [0, 50, 100].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(142,155,199,.2)" stroke-dasharray="3 4"/><text x="${L - 6}" y="${y(v) + 3}" text-anchor="end">${v}%</text>`).join("");
    const dots = pts.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="${i === pts.length - 1 ? 5 : 3}" fill="${i === pts.length - 1 ? "#00E5FF" : "#12163A"}" stroke="#00E5FF" stroke-width="2"/>`).join("");
    const labels = pts.map((_, i) => (i === 0 || i === pts.length - 1) ? `<text x="${x(i)}" y="${H - 6}" text-anchor="${i ? "end" : "start"}">${i ? "latest" : "oldest"}</text>` : "").join("");
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Accuracy of your last ${pts.length} rounds">
      <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00E5FF" stop-opacity=".35"/><stop offset="1" stop-color="#00E5FF" stop-opacity="0"/></linearGradient></defs>
      ${grid}<path d="${area}" fill="url(#ga)"/><path d="${line}" fill="none" stroke="#00E5FF" stroke-width="2.5" stroke-linejoin="round"/>${dots}${labels}</svg>`;
  }

  function render() {
    const { s, attempted, accuracy, avgMs, perMod } = stats();
    const lv = Store.level();
    const solvedAll = Store.solved();
    const tried = perMod.filter((p) => p.tried > 0 && p.acc !== null);
    const weak = tried.length ? tried.reduce((a, b) => (b.acc < a.acc ? b : a)) : null;
    const strong = tried.length ? tried.reduce((a, b) => (b.acc > a.acc ? b : a)) : null;

    root.innerHTML = `
      <div>
        <p class="eyebrow">// PROGRESS REPORT</p>
        <h1 class="h-display">Your dashboard</h1>
        <p class="muted">Everything here is saved in this browser.</p>
      </div>

      <section class="top-row">
        <div class="panel rank-card">
          <span class="eyebrow">CURRENT RANK</span>
          <div class="rank-name">${esc(lv.rank)}</div>
          <span class="mono">LEVEL ${lv.level} | ${s.xp} XP total</span>
          <div class="bar"><i style="width:${lv.pct}%"></i></div>
          <span class="mono muted">${lv.need - lv.into} XP to level ${lv.level + 1}</span>
        </div>
        <div class="panel insight">
          <span class="eyebrow">// INSIGHT</span>
          ${weak && strong && weak.m.id !== strong.m.id
            ? `<p>Strongest: <b>${esc(strong.m.title)}</b> (${strong.acc}%)</p><p>Needs practice: <b class="bad">${esc(weak.m.title)}</b> (${weak.acc}%)</p><a class="btn" href="lab.html#${weak.m.id}">Train ${esc(weak.m.title)}</a>`
            : tried.length ? `<p>Play more modules to unlock a comparison of your strengths.</p><a class="btn" href="lab.html">Open the lab</a>`
            : `<p>No data yet. Finish a round to see your strengths and weak spots.</p><a class="btn primary" href="lab.html">Start a mission</a>`}
        </div>
      </section>

      <section class="kpis">
        <div class="panel kpi"><span>SOLVED</span><b>${solvedAll}/${CS.TOTAL}</b><small>challenges</small></div>
        <div class="panel kpi"><span>ACCURACY</span><b>${accuracy}%</b><small>latest attempts</small></div>
        <div class="panel kpi"><span>BEST STREAK</span><b>${s.bestStreak}</b><small>correct in a row</small></div>
        <div class="panel kpi"><span>AVG RESPONSE</span><b>${avgMs ? (avgMs / 1000).toFixed(1) + "s" : "-"}</b><small>per question</small></div>
      </section>

      <section class="mid-row">
        <div class="panel chart"><h2 class="h-display">Accuracy, last rounds</h2>${chart(s.rounds)}</div>
        <div class="panel"><h2 class="h-display">Module mastery</h2>
          <div class="mastery">${perMod.map((p) => `
            <div class="m-row"><div class="m-top"><span>${esc(p.m.title)}</span><span class="mono">${p.done}/${p.total} solved${p.acc !== null ? " | " + p.acc + "% acc" : ""}</span></div>
            <div class="bar ${p.acc !== null && p.acc < 50 ? "warn" : ""}"><i style="width:${Math.round((p.done / p.total) * 100)}%"></i></div></div>`).join("")}
          </div></div>
      </section>

      <section class="panel"><h2 class="h-display">Badges ${Object.keys(s.badges).length}/${CS.BADGES.length}</h2>
        <div class="badges">${CS.BADGES.map((b) => {
          const got = s.badges[b.id];
          return `<div class="panel bdg ${got ? "" : "locked"}"><b>${esc(b.name)}</b><span>${esc(b.desc)}</span><span class="when">${got ? "Unlocked " + ago(got) : "Locked"}</span></div>`;
        }).join("")}</div></section>

      <section class="panel"><h2 class="h-display">Recent rounds</h2>
        ${s.rounds.length ? `<ul class="log">${s.rounds.slice(-8).reverse().map((r) => {
          const acc = Math.round((r.correct / r.total) * 100), m = CS.MODULES[r.module];
          return `<li><span>${esc(m ? m.title : r.module)}</span><span class="mono">${r.correct}/${r.total} correct</span><span class="acc ${acc < 50 ? "low" : ""}">${acc}%</span><span class="mono">${ago(r.at)}</span></li>`;
        }).join("")}</ul>` : `<p class="empty">No rounds played yet.</p>`}
      </section>

      <section class="panel danger-zone">
        <span class="muted">Want a fresh start? This deletes XP, badges and history from this browser.</span>
        <button class="btn danger" id="resetBtn">${armed ? "Click again to confirm" : "Reset progress"}</button>
      </section>`;

    document.getElementById("resetBtn").addEventListener("click", () => {
      if (!armed) { armed = true; render(); setTimeout(() => { armed = false; }, 4000); return; }
      Store.reset(); armed = false; FX.navXp(); render(); FX.toast("<b>Progress reset.</b>");
    });
    FX.navXp();
  }
  render();
})();
