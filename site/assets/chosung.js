/* 초성다섯: 초성만 보고 낱말 다섯 개 맞히기 */
(function () {
  const G = "chosung", TRIES = 3;
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ".split("");
  const cho = w => [...w].map(ch => { const c = ch.charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ch; }).join("");
  const qs = HP.pick(HP.data.chosung);
  const st = HP.loadState(G, { i: 0, res: [], tries: 0, hint: false, done: false });
  const $ = id => document.getElementById(id);
  const ICON = { s: "⭐", h: "🌗", f: "▫️" };

  function render() {
    $("cs-dots").innerHTML = qs.map((_, k) => `<i class="${st.res[k] ? "r-" + st.res[k] : k === st.i && !st.done ? "now" : ""}"></i>`).join("");
    $("cs-play").hidden = st.done; $("cs-end").hidden = !st.done;
    if (!st.done) {
      const [cat, ans] = qs[st.i];
      $("cs-n").textContent = `${st.i + 1} / ${qs.length}`;
      $("cs-cat").textContent = cat;
      $("cs-q").innerHTML = [...cho(ans)].map((c, k) => `<span>${st.hint && k === 0 ? ans[0] : c}</span>`).join("");
      $("cs-left").textContent = `기회 ${TRIES - st.tries}번`;
      $("cs-hint").disabled = st.hint;
    } else {
      const score = st.res.filter(r => r === "s").length + st.res.filter(r => r === "h").length * 0.5;
      $("cs-end").querySelector(".msg").innerHTML = `<b>${score}점</b> / ${qs.length}점`;
      $("cs-review").innerHTML = qs.map(([cat, a], k) => `<li><span>${ICON[st.res[k]]}</span>${cat} · <b>${a}</b></li>`).join("");
    }
  }
  function next(r) {
    st.res[st.i] = r; st.i++; st.tries = 0; st.hint = false;
    if (st.i >= qs.length) {
      st.done = true;
      const stars = st.res.filter(x => x !== "f").length;
      HP.record(G, stars >= 3, stars + 1);
    }
    HP.saveState(G, st); render();
    if (st.done) setTimeout(showStats, 700); else $("cs-input").focus();
  }
  $("cs-form").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("cs-input").value.replace(/\s/g, ""); if (!v) return;
    const ans = qs[st.i][1];
    $("cs-input").value = "";
    if (v === ans) { HP.toast(st.hint ? "정답! (힌트 써서 반 개)" : "정답!", 1000); next(st.hint ? "h" : "s"); return; }
    st.tries++;
    if (cho(v) !== cho(ans)) HP.toast("초성이 달라요");
    else HP.toast("초성은 맞는데 다른 낱말이에요");
    if (st.tries >= TRIES) { HP.toast(`정답은 '${ans}'`, 1600); next("f"); return; }
    HP.saveState(G, st); render();
  });
  $("cs-hint").onclick = () => { st.hint = true; HP.saveState(G, st); render(); $("cs-input").focus(); };
  $("cs-skip").onclick = () => { HP.toast(`정답은 '${qs[st.i][1]}'`, 1600); next("f"); };
  function shareText() {
    return `하루한판 초성다섯 #${HP.num()}\n${st.res.map(r => ICON[r]).join("")}`;
  }
  function showStats() {
    HP.modal(`<h2>초성다섯 기록</h2><p class="small">별 3개 이상이면 성공으로 쳐요</p>${HP.statsHtml(G, 6, ["0개", "1개", "2개", "3개", "4개", "5개"])}<p class="next">다음 문제까지 <b data-cd></b></p><button class="btn primary" id="sh2">결과 공유하기</button>`);
    const cd = document.querySelector("[data-cd]"); const t = () => cd.textContent = HP.fmt(HP.msToNext()); t(); clearInterval(window.__cdT); window.__cdT = setInterval(t, 1000);
    $("sh2").onclick = () => HP.share(shareText(), "chosung.html");
  }
  $("cs-share").onclick = () => HP.share(shareText(), "chosung.html");
  $("cs-stats").onclick = showStats;
  $("cs-help").onclick = () => HP.modal($("cs-howto").innerHTML);
  render();
  if (!st.res.length && !st.tries && !HP.store.get("seen:" + G)) { HP.store.set("seen:" + G, 1); $("cs-help").click(); }
})();
