/* 하루한판 공통: 날짜, 저장, 기록, 공유, 알림 */
(function () {
  const DAY = 86400000, KST = 9 * 3600000;
  const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(window.__HP.split("").reverse().join("")), c => c.charCodeAt(0))));
  const startDay = Math.floor((Date.parse(data.start + "T00:00:00+09:00") + KST) / DAY);
  const todayDay = () => Math.floor((Date.now() + KST) / DAY);
  const num = () => Math.max(1, todayDay() - startDay + 1);
  const pick = (list, n = num()) => list[(n - 1) % list.length];
  const dateLabel = () => {
    const d = new Date(Date.now() + KST);
    return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${"일월화수목금토"[d.getUTCDay()]}요일`;
  };
  const msToNext = () => DAY - ((Date.now() + KST) % DAY);
  const fmt = ms => { const s = Math.floor(ms / 1000); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(v => String(v).padStart(2, "0")).join(":"); };

  const store = {
    get(k, d) { try { const v = localStorage.getItem("hp:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("hp:" + k, JSON.stringify(v)); } catch {} }
  };
  const stateKey = game => `${game}:${num()}`;
  const loadState = (game, d) => store.get(stateKey(game), d);
  const saveState = (game, s) => store.set(stateKey(game), s);

  function stats(game) { return store.get("stats:" + game, { played: 0, won: 0, streak: 0, best: 0, last: 0, dist: {} }); }
  function record(game, won, bucket) {
    const s = stats(game), n = num();
    if (s.lastRecorded === n) return s;
    s.played++; if (won) s.won++;
    s.streak = won ? (s.last === n - 1 ? s.streak + 1 : 1) : 0;
    if (won) s.last = n;
    s.best = Math.max(s.best, s.streak);
    if (bucket != null) s.dist[bucket] = (s.dist[bucket] || 0) + 1;
    s.lastRecorded = n;
    store.set("stats:" + game, s);
    return s;
  }
  function liveStreak(game) { const s = stats(game); return (s.last >= num() - 1) ? s.streak : 0; }

  function toast(msg, ms = 1800) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("on");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), ms);
  }

  const siteUrl = () => location.origin + location.pathname.replace(/[^/]*$/, "");
  async function share(text, path = "") {
    const url = siteUrl() + path;
    const full = `${text}\n${url}`;
    if (navigator.share) {
      try { await navigator.share({ text: full }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(full); toast("결과를 복사했어요. 카톡에 붙여 넣어 보세요"); }
    catch { prompt("아래 내용을 복사해 주세요", full); }
  }

  function modal(html) {
    let m = document.querySelector(".modal");
    if (!m) {
      m = document.createElement("div"); m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
      m.innerHTML = '<div class="sheet"><button class="x" aria-label="닫기">×</button><div class="body"></div></div>';
      document.body.appendChild(m);
      m.addEventListener("click", e => { if (e.target === m || e.target.classList.contains("x")) m.classList.remove("on"); });
      document.addEventListener("keydown", e => { if (e.key === "Escape") m.classList.remove("on"); });
    }
    m.querySelector(".body").innerHTML = html; m.classList.add("on");
    return m.querySelector(".body");
  }

  function statsHtml(game, maxBucket, labels) {
    const s = stats(game);
    const pct = s.played ? Math.round(s.won / s.played * 100) : 0;
    let bars = "";
    if (maxBucket) {
      const vals = []; for (let i = 1; i <= maxBucket; i++) vals.push(s.dist[i] || 0);
      const top = Math.max(1, ...vals);
      bars = '<div class="dist">' + vals.map((v, i) => `<div class="row"><span>${labels ? labels[i] : i + 1}</span><i style="width:${Math.max(8, v / top * 100)}%">${v}</i></div>`).join("") + "</div>";
    }
    return `<div class="stats"><div><b>${s.played}</b>판</div><div><b>${pct}</b>% 성공</div><div><b>${liveStreak(game)}</b>연속</div><div><b>${s.best}</b>최고</div></div>${bars}`;
  }

  function countdown(el) {
    const tick = () => { el.textContent = fmt(msToNext()); if (msToNext() < 1500) setTimeout(() => location.reload(), 1600); };
    tick(); setInterval(tick, 1000);
  }

  window.HP = { data, num, pick, dateLabel, store, loadState, saveState, stats, record, liveStreak, toast, share, modal, statsHtml, countdown, fmt, msToNext };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-num]").forEach(e => e.textContent = num());
    document.querySelectorAll("[data-date]").forEach(e => e.textContent = dateLabel());
    document.querySelectorAll("[data-countdown]").forEach(countdown);
  });
})();
