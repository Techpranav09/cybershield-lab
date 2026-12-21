/* =========================================================
   store.js  ->  saves progress in the browser (localStorage)
   Later, this file is replaced by API calls to Django.
   ========================================================= */
const Store = (() => {
  const KEY = "cybershield_lab_v1";
  const XP_PER_LEVEL = 500;

  const blank = () => ({ xp: 0, results: {}, rounds: [], badges: {}, bestStreak: 0 });

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return Object.assign(blank(), JSON.parse(raw));
    } catch (e) { /* ignore */ }
    return blank();
  }
  let s = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ } }

  /* record one answered challenge; returns XP gained (only for improving your best) */
  function record(id, module, correct, ms, points) {
    const prev = s.results[id];
    const prevBest = prev ? prev.best : 0;
    s.results[id] = {
      module, correct, ms, best: Math.max(prevBest, points),
      attempts: (prev ? prev.attempts : 0) + 1,
      everCorrect: (prev && prev.everCorrect) || correct,
      fastOk: (prev && prev.fastOk) || (correct && module !== "pass" && ms < 5000),
      at: Date.now()
    };
    const gain = Math.max(0, points - prevBest);
    s.xp += gain;
    save();
    return gain;
  }

  function addRound(round) {
    s.rounds.push(Object.assign({ at: Date.now() }, round));
    if (s.rounds.length > 60) s.rounds.shift();
    if (round.maxStreak > s.bestStreak) s.bestStreak = round.maxStreak;
    save();
  }

  /* count challenges answered correctly at least once, per module */
  function solved(module) {
    return Object.entries(s.results).filter(([id, r]) => (!module || r.module === module) && r.everCorrect).length;
  }
  function attempted(module) {
    return Object.values(s.results).filter((r) => !module || r.module === module).length;
  }

  function checkBadges(lastRound) {
    const rules = {
      first_blood: () => attempted() >= 1,
      phish_hunter: () => solved("phish") >= 5,
      link_ninja: () => solved("url") >= 5,
      scam_slayer: () => solved("scam") >= 4,
      fort_knox: () => solved("pass") >= 3,
      speed_demon: () => Object.values(s.results).filter((r) => r.fastOk).length >= 3,
      streak_5: () => s.bestStreak >= 5,
      perfect_round: () => !!lastRound && lastRound.total >= 6 && lastRound.correct === lastRound.total,
      completionist: () => solved() >= CS.TOTAL
    };
    const fresh = [];
    CS.BADGES.forEach((b) => {
      if (!s.badges[b.id] && rules[b.id] && rules[b.id]()) { s.badges[b.id] = Date.now(); fresh.push(b); }
    });
    if (fresh.length) save();
    return fresh;
  }

  function level() {
    const lv = Math.floor(s.xp / XP_PER_LEVEL) + 1;
    const into = s.xp % XP_PER_LEVEL;
    const rank = CS.RANKS[Math.min(CS.RANKS.length - 1, Math.floor((lv - 1) * 0.8))];
    return { level: lv, into, need: XP_PER_LEVEL, pct: Math.round((into / XP_PER_LEVEL) * 100), rank };
  }

  function reset() { s = blank(); save(); }

  return { get state() { return s; }, record, addRound, solved, attempted, checkBadges, level, reset };
})();
