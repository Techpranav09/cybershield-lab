/* =========================================================
   lab.js  ->  the game engine
   1. Hub (choose a mission)
   2. Round flow (question -> timer -> answer -> feedback -> next)
   3. Four question types (email, url, message, password)
   4. Round summary + badges
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const view = $("#view");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const ICONS = {
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 6h18v12H3z"/><path d="M3 7l9 7 9-7"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/></svg>'
  };

  let round = null, timer = null, locked = false;

  /* ---------- routing ---------- */
  function go(h) { if (location.hash === "#" + h) route(); else location.hash = h; }
  function route() {
    stopTimer();
    const h = location.hash.slice(1);
    if (h && CS.MODULES[h]) startRound(h); else renderHub();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  /* ---------- 1. HUB ---------- */
  function renderHub() {
    round = null;
    const lv = Store.level();
    view.innerHTML = `
      <section class="hub-head">
        <div>
          <p class="eyebrow">// MISSION CONTROL</p>
          <h1 class="h-display">Choose your mission</h1>
          <p class="muted">${CS.TOTAL} challenges across 4 modules. Answer fast for bonus points. Your progress is saved in this browser.</p>
        </div>
        <div class="panel lvl-card">
          <span class="eyebrow">${esc(lv.rank)}</span>
          <div class="lvl-num">LVL ${lv.level}</div>
          <div class="bar"><i style="width:${lv.pct}%"></i></div>
          <span class="muted mono">${lv.into} / ${lv.need} XP</span>
        </div>
      </section>
      <section class="mods">
        ${Object.values(CS.MODULES).map((m) => {
          const done = Store.solved(m.id), total = m.items.length;
          return `
          <article class="panel spot mod">
            <span class="spot-fx"></span>
            <div class="mod-ico">${ICONS[m.icon]}</div>
            <h2 class="h-display">${esc(m.title)}</h2>
            <p class="muted">${esc(m.sub)}</p>
            <div class="mod-meta"><span class="mono">${done}/${total} solved</span><span class="mono muted">${m.limit ? m.limit + "s per question" : "no timer"}</span></div>
            <div class="bar"><i style="width:${Math.round((done / total) * 100)}%"></i></div>
            <button class="btn ${done ? "" : "primary"}" data-start="${m.id}">${done ? "Play again" : "Start mission"}</button>
          </article>`;
        }).join("")}
      </section>`;
    $$("[data-start]").forEach((b) => b.addEventListener("click", () => go(b.dataset.start)));
  }

  /* ---------- 2. ROUND FLOW ---------- */
  function startRound(id) {
    const m = CS.MODULES[id];
    round = { m: id, mod: m, items: id === "pass" ? m.items.slice() : shuffle(m.items), i: 0, score: 0, correct: 0, streak: 0, maxStreak: 0, xp: 0, limit: m.limit };
    renderQuestion();
  }

  function hudHTML() {
    const r = round, total = r.items.length;
    const pips = r.items.map((_, i) => `<i class="${i < r.i ? "done" : i === r.i ? "now" : ""}"></i>`).join("");
    const ring = r.limit ? `
      <div class="ring-wrap"><svg class="ring" viewBox="0 0 44 44"><circle class="rb" cx="22" cy="22" r="18"/><circle class="rf" id="ringFg" cx="22" cy="22" r="18"/></svg><span id="ringTxt">${r.limit}</span></div>` : "";
    return `
      <div class="hud">
        <div class="hud-l">
          <a class="back" href="#" id="backHub">&larr; Hub</a>
          <h1 class="h-display">${esc(r.mod.title)}</h1>
        </div>
        <div class="pips" aria-label="Progress ${r.i + 1} of ${total}">${pips}</div>
        <div class="hud-r">
          <div class="stat"><span>SCORE</span><b id="hScore">${r.score}</b></div>
          <div class="stat"><span>STREAK</span><b id="hStreak">${r.streak}</b></div>
          ${ring}
          <button class="icon-btn" id="sndBtn" title="Sound on/off" aria-label="Toggle sound">${FX.isSound() ? "SFX ON" : "SFX OFF"}</button>
        </div>
      </div>`;
  }

  function renderQuestion() {
    const r = round, item = r.items[r.i];
    locked = false;
    let stage = "";
    if (r.m === "phish") stage = emailHTML(item);
    else if (r.m === "url") stage = urlHTML(item);
    else if (r.m === "scam") stage = scamHTML(item);
    else stage = passHTML(item);
    view.innerHTML = hudHTML() + `<div id="stage">${stage}</div><div id="fb"></div>`;

    $("#backHub").addEventListener("click", (e) => { e.preventDefault(); stopTimer(); history.replaceState(null, "", "lab.html"); renderHub(); window.scrollTo(0, 0); });
    $("#sndBtn").addEventListener("click", (e) => { e.target.textContent = FX.toggleSound() ? "SFX ON" : "SFX OFF"; });

    if (r.m === "pass") { bindPass(item); r.t0 = performance.now(); return; }

    $$("[data-pick]").forEach((b) => b.addEventListener("click", () => answer(b.dataset.pick)));
    $$(".fake-link").forEach((a) => {
      a.addEventListener("mouseenter", () => { const s = $("#statusBar"); s.textContent = a.dataset.real; s.classList.add("live"); });
      a.addEventListener("mouseleave", () => { const s = $("#statusBar"); s.textContent = "Hover over the link to see where it really goes"; s.classList.remove("live"); });
      a.addEventListener("click", (e) => { e.preventDefault(); FX.toast("<b>Link blocked.</b> In the lab we only inspect links, never open them.", "bad"); });
    });
    startTimer();
  }

  /* ----- timer ----- */
  function startTimer() {
    stopTimer();
    const r = round, C = 2 * Math.PI * 18, fg = $("#ringFg"), tx = $("#ringTxt");
    fg.style.strokeDasharray = C;
    r.t0 = performance.now();
    timer = setInterval(() => {
      const left = Math.max(0, r.limit - (performance.now() - r.t0) / 1000);
      fg.style.strokeDashoffset = C * (1 - left / r.limit);
      tx.textContent = Math.ceil(left);
      fg.classList.toggle("low", left <= 5);
      if (left <= 0) { stopTimer(); answer(null, true); }
    }, 100);
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  /* ----- answer + feedback ----- */
  function answer(pick, timedOut) {
    if (locked) return;
    locked = true; stopTimer();
    const r = round, item = r.items[r.i];
    const ms = performance.now() - r.t0;
    const correct = !timedOut && ((pick === "bad") === item.bad);
    const remaining = Math.max(0, r.limit - ms / 1000);
    const pts = correct ? 100 + Math.round(50 * remaining / r.limit) : 0;

    r.streak = correct ? r.streak + 1 : 0;
    r.maxStreak = Math.max(r.maxStreak, r.streak);
    r.score += pts; if (correct) r.correct++;
    r.xp += Store.record(item.id, r.m, correct, ms, pts);
    FX.beep(correct);
    if (correct && r.streak === 5) FX.toast("<b>5 in a row!</b> You are on fire.");

    $("#hScore").textContent = r.score; $("#hStreak").textContent = r.streak;
    $$("[data-pick]").forEach((b) => { b.disabled = true; if (b.dataset.pick === pick) b.classList.add(correct ? "hit" : "miss"); });
    if (r.m === "url") $("#urlParts").innerHTML = urlBreakdown(item);

    const labels = r.mod.labels, answerWord = item.bad ? labels[0] : labels[1];
    const last = r.i === r.items.length - 1;
    $("#fb").innerHTML = `
      <div class="panel fb ${correct ? "ok" : "bad"}">
        <div class="fb-head"><span class="verdict">${correct ? "THREAT NEUTRALISED" : timedOut ? "TIME OUT" : "BREACH DETECTED"}</span><span class="pts mono">+${pts} pts</span></div>
        <p class="ans">Correct answer: <b>${esc(answerWord)}</b></p>
        <h3 class="flag-title">${item.bad ? "Red flags" : "Green signs"}</h3>
        <ul class="flags ${item.bad ? "red" : "green"}">${item.flags.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
        <p class="why">${esc(item.why)}</p>
        <button class="btn primary" id="nextBtn">${last ? "See results" : "Next"} <kbd>Enter</kbd></button>
      </div>`;
    $("#nextBtn").addEventListener("click", advance);
    $("#fb").scrollIntoView({ behavior: FX.reduce ? "auto" : "smooth", block: "nearest" });
    $("#nextBtn").focus({ preventScroll: true });
  }

  function advance() {
    round.i++;
    if (round.i >= round.items.length) finishRound(); else { renderQuestion(); window.scrollTo(0, 0); }
  }

  /* keyboard: 1 = first choice, 2 = second, Enter = next */
  document.addEventListener("keydown", (e) => {
    if (!round || round.m === "pass") return;
    if (e.target.matches && e.target.matches("input, textarea")) return;
    if (e.key === "1" || e.key === "2") {
      const btn = $$("[data-pick]")[Number(e.key) - 1];
      if (btn && !btn.disabled) btn.click();
    }
  });

  /* ---------- 3. QUESTION TYPES ---------- */
  function choicesHTML(labels) {
    return `<div class="choices">
      <button class="btn danger" data-pick="bad">${esc(labels[0])} <kbd>1</kbd></button>
      <button class="btn" data-pick="good">${esc(labels[1])} <kbd>2</kbd></button>
    </div>`;
  }

  function emailHTML(e) {
    const paras = e.body.map((p) => p === "{{link}}"
      ? `<p><a href="#" class="fake-link" data-real="${esc(e.link.real)}">${esc(e.link.text)}</a></p>`
      : `<p>${esc(p)}</p>`).join("");
    return `
      <p class="ask">Is this email a phishing attempt? Hover over the link before you decide.</p>
      <div class="panel mail">
        <div class="mail-bar"><i></i><i></i><i></i><span>INBOX</span></div>
        <div class="mail-head">
          <div class="avatar">${esc(e.from.name[0])}</div>
          <div>
            <div><b>${esc(e.from.name)}</b> <span class="mono addr">&lt;${esc(e.from.addr)}&gt;</span></div>
            <div class="subject">${esc(e.subject)}</div>
            <div class="muted to">To: you@mail.com</div>
          </div>
        </div>
        <div class="mail-body">${paras}</div>
        <div class="status-bar mono" id="statusBar">Hover over the link to see where it really goes</div>
      </div>
      ${choicesHTML(round.mod.labels)}`;
  }

  function urlHTML(u) {
    return `
      <p class="ask">Is this web address safe or fake?</p>
      <p class="ctx">${esc(u.context)}</p>
      <div class="panel browser">
        <div class="url-bar"><span class="lock">&#9679;</span><code id="urlParts">${esc(u.url)}</code></div>
      </div>
      ${choicesHTML(round.mod.labels)}`;
  }

  function urlBreakdown(u) {
    let p;
    try { p = new URL(u.url); } catch (e) { return esc(u.url); }
    const host = p.hostname, i = host.lastIndexOf(u.domain);
    const pre = i > 0 ? host.slice(0, i) : "", dom = i >= 0 ? u.domain : host, post = i >= 0 ? host.slice(i + u.domain.length) : "";
    const cls = u.bad ? "dom bad" : "dom ok";
    return `<span class="seg dim">${esc(p.protocol)}//</span>` +
      (p.username ? `<span class="seg strike">${esc(p.username)}@</span>` : "") +
      `<span class="seg dim">${esc(pre)}</span><span class="seg ${cls}">${esc(dom)}</span><span class="seg dim">${esc(post)}</span>` +
      `<span class="seg dim">${esc(p.pathname + p.search)}</span>`;
  }

  function scamHTML(s) {
    return `
      <p class="ask">Is this message a scam or legit?</p>
      <div class="panel phone">
        <div class="phone-top"><span class="chan mono">${esc(s.channel)}</span><b>${esc(s.from)}</b></div>
        <div class="bubble">${esc(s.text)}</div>
      </div>
      ${choicesHTML(round.mod.labels)}`;
  }

  /* ---------- password missions ---------- */
  function passHTML(mi) {
    return `
      <div class="panel pass">
        <p class="eyebrow">// MISSION ${round.i + 1} OF ${round.items.length}</p>
        <h2 class="h-display">${esc(mi.title)}</h2>
        <p class="brief">${esc(mi.brief)}</p>
        ${mi.username ? `<p class="acct">Account username: <code>${esc(mi.username)}</code></p>` : ""}
        <label class="lbl" for="pwIn">Type a password</label>
        <div class="pw-row">
          <input id="pwIn" type="password" autocomplete="off" spellcheck="false" placeholder="Try something..." />
          <button class="btn" id="pwEye" type="button">Show</button>
        </div>
        <div class="meter" id="meter" data-lv="0"><i></i><i></i><i></i><i></i><i></i></div>
        <div class="meter-meta"><span id="pwLabel" class="mono">Type something</span><span>Crack time: <b id="pwTime" class="mono">-</b></span></div>
        <ul class="reqs" id="reqs">${mi.reqs.map(([k, label]) => `<li data-k="${k}"><span class="tick"></span>${esc(label)}</li>`).join("")}</ul>
        <button class="btn primary" id="pwRun" type="button">Run crack simulation</button>
        <pre class="term" id="term" hidden></pre>
        <div id="pwResult"></div>
        <p class="note muted">Practice only. Your password never leaves this page. Do not type your real passwords here.</p>
      </div>`;
  }

  function bindPass(mi) {
    const inp = $("#pwIn");
    function paint() {
      const a = PasswordLab.analyze(inp.value, mi.username || "");
      $("#meter").dataset.lv = a.level;
      $$("#meter i").forEach((s, i) => s.classList.toggle("on", i < a.level));
      $("#pwLabel").textContent = a.label + (inp.value ? " | score " + a.score : "");
      $("#pwTime").textContent = a.crackLabel;
      $$("#reqs li").forEach((li) => li.classList.toggle("ok", PasswordLab.test(li.dataset.k, a)));
      return a;
    }
    inp.addEventListener("input", paint); paint();
    $("#pwEye").addEventListener("click", (e) => { const show = inp.type === "password"; inp.type = show ? "text" : "password"; e.target.textContent = show ? "Hide" : "Show"; });
    $("#pwRun").addEventListener("click", () => runSim(mi, inp, paint));
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") $("#pwRun").click(); });
    inp.focus();
  }

  function runSim(mi, inp, paint) {
    if (!inp.value) return FX.toast("<b>Type a password first.</b>", "bad");
    const a = paint(), term = $("#term"), run = $("#pwRun");
    run.disabled = true; term.hidden = false; term.textContent = ""; $("#pwResult").innerHTML = "";
    const cracked = a.crackSeconds < 3.15e7;
    const lines = [
      "> loading wordlist ........ 14,344,391 entries",
      "> attack mode: dictionary + brute force",
      "> speed: 10,000,000,000 guesses / second",
      "> testing combinations ...",
      "> [##########--------------------]  33%",
      "> [####################----------]  66%",
      cracked ? "> [##############################] 100%" : "> [##############################] still running...",
      cracked ? "[!] PASSWORD CRACKED in " + a.crackLabel : "[OK] NOT CRACKED. Estimated time needed: " + a.crackLabel
    ];
    lines.forEach((ln, i) => setTimeout(() => {
      const last = i === lines.length - 1;
      term.innerHTML += (last ? `<span class="${cracked ? "t-bad" : "t-ok"}">${esc(ln)}</span>` : esc(ln)) + "\n";
      if (last) { FX.beep(!cracked); evaluate(mi, a); }
    }, 380 * (i + 1)));
  }

  function evaluate(mi, a) {
    const run = $("#pwRun"), out = $("#pwResult");
    const unmet = mi.reqs.filter(([k]) => !PasswordLab.test(k, a));
    const r = round, last = r.i === r.items.length - 1;
    if (!unmet.length) {
      const ms = performance.now() - r.t0, pts = 150 + Math.round((a.score / 100) * 50);
      r.score += pts; r.correct++; r.streak++; r.maxStreak = Math.max(r.maxStreak, r.streak);
      r.xp += Store.record(mi.id, "pass", true, ms, pts);
      $("#hScore").textContent = r.score; $("#hStreak").textContent = r.streak;
      out.innerHTML = `<div class="fb ok panel"><div class="fb-head"><span class="verdict">MISSION COMPLETE</span><span class="pts mono">+${pts} pts</span></div>
        <p class="why">All requirements met. Estimated crack time: <b>${esc(a.crackLabel)}</b>.</p>
        <button class="btn primary" id="nextBtn">${last ? "See results" : "Next mission"} <kbd>Enter</kbd></button></div>`;
      $("#nextBtn").addEventListener("click", advance); $("#nextBtn").focus();
    } else {
      r.streak = 0; $("#hStreak").textContent = 0;
      out.innerHTML = `<div class="fb bad panel"><div class="fb-head"><span class="verdict">NOT YET</span></div>
        <p class="why">Still missing:</p><ul class="flags red">${unmet.map(([, l]) => `<li>${esc(l)}</li>`).join("")}</ul>
        <p class="why">Edit the password above and try again.</p>
        <button class="btn" id="skipBtn">Skip this mission</button></div>`;
      $("#skipBtn").addEventListener("click", () => {
        Store.record(mi.id, "pass", false, performance.now() - r.t0, 0);
        advance();
      });
      run.disabled = false;
    }
  }

  /* ---------- 4. SUMMARY ---------- */
  function finishRound() {
    stopTimer();
    const r = round, total = r.items.length, acc = Math.round((r.correct / total) * 100);
    const summary = { module: r.m, score: r.score, total, correct: r.correct, maxStreak: r.maxStreak, xp: r.xp };
    Store.addRound(summary);
    const fresh = Store.checkBadges(summary);
    FX.navXp();
    if (fresh.length || acc === 100) FX.fanfare();
    const lv = Store.level();
    const grade = acc === 100 ? "S" : acc >= 80 ? "A" : acc >= 60 ? "B" : acc >= 40 ? "C" : "D";

    view.innerHTML = `
      <section class="summary">
        <p class="eyebrow">// ROUND COMPLETE | ${esc(r.mod.title).toUpperCase()}</p>
        <div class="grade-row"><div class="grade ${acc >= 60 ? "ok" : "bad"}">${grade}</div><div><h1 class="h-display">${acc >= 80 ? "Excellent defence" : acc >= 50 ? "Good, keep training" : "Time to train harder"}</h1><p class="muted">${r.correct} of ${total} correct</p></div></div>
        <div class="sum-grid">
          <div class="panel sum"><span>SCORE</span><b>${r.score}</b></div>
          <div class="panel sum"><span>ACCURACY</span><b>${acc}%</b></div>
          <div class="panel sum"><span>BEST STREAK</span><b>${r.maxStreak}</b></div>
          <div class="panel sum"><span>XP EARNED</span><b>+${r.xp}</b></div>
        </div>
        <div class="panel lvl-line"><span class="mono">${esc(lv.rank)} | LVL ${lv.level}</span><div class="bar"><i style="width:${lv.pct}%"></i></div><span class="mono muted">${lv.into}/${lv.need} XP</span></div>
        ${r.xp === 0 && r.correct ? '<p class="muted note">XP is only awarded when you beat your best score on a challenge, so replaying cannot be farmed.</p>' : ""}
        ${fresh.length ? `<h2 class="h-display sm">Badges unlocked</h2><div class="newb">${fresh.map((b) => `<div class="panel badge-new"><b>${esc(b.name)}</b><span class="muted">${esc(b.desc)}</span></div>`).join("")}</div>` : ""}
        <div class="sum-btns">
          <button class="btn primary" id="again">Play again</button>
          <button class="btn" id="hub">Back to hub</button>
          <a class="btn" href="dashboard.html">Dashboard</a>
        </div>
      </section>`;
    fresh.forEach((b, i) => setTimeout(() => FX.toast("<b>Badge unlocked:</b> " + esc(b.name)), i * 500));
    $("#again").addEventListener("click", () => startRound(r.m));
    $("#hub").addEventListener("click", () => { history.replaceState(null, "", "lab.html"); renderHub(); window.scrollTo(0, 0); });
  }

  route();
})();
