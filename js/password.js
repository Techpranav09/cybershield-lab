/* =========================================================
   password.js  ->  password strength engine
   Everything runs inside the browser. Nothing is sent anywhere.
   ========================================================= */
const PasswordLab = (() => {
  const GUESSES_PER_SEC = 1e10;          // a fast offline attack
  const COMMON = ["123456", "123456789", "12345678", "password", "password1", "passw0rd", "qwerty", "qwerty123", "abc123",
    "111111", "000000", "123123", "654321", "admin", "admin123", "welcome", "welcome1", "iloveyou", "letmein", "monkey",
    "dragon", "football", "cricket", "sunshine", "princess", "1q2w3e4r", "india123", "krishna", "shivaji", "mumbai", "pune123", "login"];
  const WORDS = ["password", "passw", "admin", "welcome", "iloveyou", "letmein", "monkey", "dragon", "football", "cricket", "sunshine",
    "princess", "india", "krishna", "shivaji", "mumbai", "delhi", "pune", "qwerty", "login", "secret", "master", "hello", "super", "123456"];
  const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890", "abcdefghijklmnopqrstuvwxyz"];

  const norm = (p) => p.toLowerCase().replace(/[@4]/g, "a").replace(/3/g, "e").replace(/[!1|]/g, "i")
    .replace(/0/g, "o").replace(/[$5]/g, "s").replace(/7/g, "t");

  function countSeq(low) {
    let n = 0;
    ROWS.forEach((row) => {
      [row, row.split("").reverse().join("")].forEach((r) => {
        for (let i = 0; i + 3 <= r.length; i++) if (low.includes(r.slice(i, i + 3))) n++;
      });
    });
    return n;
  }

  function human(sec) {
    if (sec < 1) return "instantly";
    if (sec < 60) return Math.round(sec) + " seconds";
    if (sec < 3600) return Math.round(sec / 60) + " minutes";
    if (sec < 86400) return Math.round(sec / 3600) + " hours";
    if (sec < 2592000) return Math.round(sec / 86400) + " days";
    if (sec < 31536000) return Math.round(sec / 2592000) + " months";
    const y = sec / 31536000;
    if (y < 1000) return Math.round(y) + " years";
    if (y < 1e6) return Math.round(y / 1000) + " thousand years";
    if (y < 1e9) return Math.round(y / 1e6) + " million years";
    return "billions of years";
  }

  function analyze(pw, username) {
    const len = pw.length;
    const has = { lower: /[a-z]/.test(pw), upper: /[A-Z]/.test(pw), digit: /\d/.test(pw), symbol: /[^A-Za-z0-9]/.test(pw) };
    const pool = (has.lower ? 26 : 0) + (has.upper ? 26 : 0) + (has.digit ? 10 : 0) + (has.symbol ? 33 : 0);
    let bits = len && pool ? len * Math.log2(pool) : 0;

    const low = pw.toLowerCase(), n = norm(pw);
    const isCommon = COMMON.includes(low) || COMMON.includes(n);
    const words = WORDS.filter((w) => n.includes(w));
    const userHit = !!username && low.includes(username.toLowerCase());
    const seq = countSeq(low);
    const repeats = (pw.match(/(.)\1{2,}/g) || []).length;
    const year = /(19|20)\d\d/.test(pw);

    let penalty = Math.min(30, words.reduce((a, w) => a + 6 + w.length, 0));
    penalty += seq * 6 + repeats * 5 + (year ? 5 : 0) + (userHit ? 15 : 0);
    bits = Math.max(0, bits - penalty);
    if (isCommon) bits = Math.min(bits, 12);

    let score = Math.round(Math.min(100, (bits / 75) * 100));
    if (len < 8) score = Math.min(score, 35);
    if (!len) score = 0;

    const crackSeconds = len ? Math.pow(2, bits) / 2 / GUESSES_PER_SEC : 0;

    const checks = {
      len8: len >= 8, len12: len >= 12, len16: len >= 16,
      upper: has.upper, lower: has.lower, digit: has.digit, symbol: has.symbol,
      notCommon: !isCommon && words.length === 0, noUser: !userHit, noSeq: seq === 0 && repeats === 0
    };
    const label = !len ? "Type something" : score < 25 ? "Very weak" : score < 50 ? "Weak" : score < 70 ? "Okay" : score < 90 ? "Strong" : "Fortress";
    return { score, bits: Math.round(bits), crackSeconds, crackLabel: len ? human(crackSeconds) : "-", checks, label, level: !len ? 0 : Math.min(5, Math.ceil(score / 20)) };
  }

  /* extra requirement tests used by the missions */
  function test(key, a) {
    switch (key) {
      case "score60": return a.score >= 60;
      case "score70": return a.score >= 70;
      case "crack100": return a.crackSeconds >= 3.15e9;
      default: return !!a.checks[key];
    }
  }

  return { analyze, test, human };
})();
