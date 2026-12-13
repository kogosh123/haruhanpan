/* 두글자: 두 글자 낱말을 자모 단위 힌트로 맞히기 */
(function () {
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ".split("");
  const JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ".split("");
  const JONG = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ".split("")];
  const MAX = 6, G = "dugeulja";
  const split = w => [...w].flatMap(ch => { const c = ch.charCodeAt(0) - 0xac00; return [CHO[Math.floor(c / 588)], JUNG[Math.floor(c / 28) % 21], JONG[c % 28]]; });
  function judge(guess, answer) {
    const g = split(guess), a = split(answer), res = Array(6).fill("x"), left = {};
    g.forEach((j, i) => { if (j === a[i]) res[i] = "g"; else if (a[i]) left[a[i]] = (left[a[i]] || 0) + 1; });
    g.forEach((j, i) => { if (res[i] === "g" || !j) return; if (left[j] > 0) { res[i] = "y"; left[j]--; } });
    return res;
  }
  window.__judge = judge;
  if (typeof document === "undefined" || !document.getElementById("dg")) return;

  const [answer, hint] = HP.pick(HP.data.word);
  const st = HP.loadState(G, { guesses: [], done: false, won: false });
  const board = document.getElementById("dg-board"), form = document.getElementById("dg-form"), input = document.getElementById("dg-input");
  document.getElementById("dg-hint").textContent = hint;

  const ICON = { g: "🟢", y: "🟡", x: "⚪" };
  const LBL = ["첫소리", "가운데", "받침"];
  function rowHtml(guess) {
    const r = judge(guess, answer); const g = split(guess);
    return '<div class="dg-row">' + [0, 1].map(s => {
      const whole = r.slice(s * 3, s * 3 + 3).every(v => v === "g");
      return `<div class="dg-card ${whole ? "hit" : ""}"><span class="syl">${guess[s]}</span><span class="pips">` +
        [0, 1, 2].map(k => `<i class="p-${r[s * 3 + k]}" title="${LBL[k]} ${g[s * 3 + k] || "없음"}">${g[s * 3 + k] || "·"}</i>`).join("") + "</span></div>";
    }).join("") + "</div>";
  }
  function emptyRow() { return '<div class="dg-row empty"><div class="dg-card"></div><div class="dg-card"></div></div>'; }
  function keysHtml() {
    const best = {}; const rank = { g: 3, y: 2, x: 1 };
    st.guesses.forEach(w => { const r = judge(w, answer), g = split(w); g.forEach((j, i) => { if (j && (!best[j] || rank[r[i]] > rank[best[j]])) best[j] = r[i]; }); });
    const line = arr => '<div class="kl">' + arr.map(j => `<span class="k k-${best[j] || ""}">${j}</span>`).join("") + "</div>";
    return line("ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ".split("")) + line("ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅔ".split(""));
  }
  function render() {
    board.innerHTML = st.guesses.map(rowHtml).join("") + (st.done ? "" : Array(MAX - st.guesses.length).fill(0).map(emptyRow).join(""));
    document.getElementById("dg-keys").innerHTML = keysHtml();
    document.getElementById("dg-left").textContent = `${MAX - st.guesses.length}번 남음`;
    form.hidden = st.done;
    const end = document.getElementById("dg-end");
    end.hidden = !st.done;
    if (st.done) end.querySelector(".msg").innerHTML = st.won ? `<b>${st.guesses.length}번 만에</b> 맞혔어요!` : `아쉬워요. 정답은 <b>${answer}</b>`;
  }
  function shareText() {
    const rows = st.guesses.map(w => { const r = judge(w, answer).map(v => ICON[v]); return r.slice(0, 3).join("") + " " + r.slice(3).join(""); });
    return `하루한판 두글자 #${HP.num()} ${st.won ? st.guesses.length : "X"}/${MAX}\n${rows.join("\n")}`;
  }
  function showStats() {
    HP.modal(`<h2>두글자 기록</h2>${HP.statsHtml(G, MAX)}<p class="next">다음 문제까지 <b data-cd></b></p><button class="btn primary" id="sh2">결과 공유하기</button>`);
    const cd = document.querySelector("[data-cd]"); const t = () => cd.textContent = HP.fmt(HP.msToNext()); t(); clearInterval(window.__cdT); window.__cdT = setInterval(t, 1000);
    document.getElementById("sh2").onclick = () => HP.share(shareText(), "dugeulja.html");
  }
  form.addEventListener("submit", e => {
    e.preventDefault();
    const w = input.value.replace(/\s/g, "");
    if (!/^[가-힣]{2}$/.test(w)) { HP.toast("완성된 글자 두 개로 써 주세요"); form.classList.add("shake"); setTimeout(() => form.classList.remove("shake"), 400); return; }
    if (st.guesses.includes(w)) { HP.toast("이미 써 본 낱말이에요"); return; }
    st.guesses.push(w); input.value = "";
    if (w === answer) { st.done = st.won = true; HP.record(G, true, st.guesses.length); }
    else if (st.guesses.length >= MAX) { st.done = true; HP.record(G, false); }
    HP.saveState(G, st); render();
    if (st.done) setTimeout(showStats, 700);
  });
  document.getElementById("dg-share").onclick = () => HP.share(shareText(), "dugeulja.html");
  document.getElementById("dg-stats").onclick = showStats;
  document.getElementById("dg-help").onclick = () => HP.modal(document.getElementById("dg-howto").innerHTML);
  render();
  if (!st.guesses.length && !HP.store.get("seen:" + G)) { HP.store.set("seen:" + G, 1); document.getElementById("dg-help").click(); }
})();
