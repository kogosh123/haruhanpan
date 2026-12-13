/* 네묶음: 낱말 16개를 넷씩 네 묶음으로 */
(function () {
  const G = "nemukkeum", LIVES = 4;
  const groups = HP.pick(HP.data.group);
  const COLORS = ["c0", "c1", "c2", "c3"], ICON = ["🟧", "🟦", "🟪", "🟫"];
  const groupOf = w => groups.findIndex(g => g.slice(1).includes(w));
  // 날마다 같은 순서로 섞기
  let seed = HP.num() * 9301 + 49297;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const words = groups.flatMap(g => g.slice(1)).map(w => [rnd(), w]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

  const st = HP.loadState(G, { solved: [], tries: [], mistakes: 0, done: false, won: false, order: null });
  let order = st.order || words, sel = [];
  const $ = id => document.getElementById(id);

  function render() {
    const solvedHtml = st.solved.map(i => `<div class="nm-solved ${COLORS[i]}"><b>${groups[i][0]}</b><span>${groups[i].slice(1).join(", ")}</span></div>`).join("");
    const rest = order.filter(w => !st.solved.includes(groupOf(w)));
    $("nm-grid").innerHTML = solvedHtml + rest.map(w => `<button class="nm-tile ${sel.includes(w) ? "on" : ""} ${w.length >= 5 ? "long" : ""}" data-w="${w}">${w}</button>`).join("");
    $("nm-lives").innerHTML = "남은 기회 " + Array(LIVES).fill(0).map((_, i) => `<i class="${i < LIVES - st.mistakes ? "on" : ""}"></i>`).join("");
    $("nm-submit").disabled = sel.length !== 4;
    $("nm-clear").disabled = !sel.length;
    $("nm-controls").hidden = st.done;
    $("nm-end").hidden = !st.done;
    if (st.done) {
      $("nm-end").querySelector(".msg").innerHTML = st.won ? (st.mistakes ? `실수 ${st.mistakes}번으로 다 풀었어요!` : "<b>한 번도 안 틀리고</b> 다 풀었어요!") : "다음엔 꼭 풀어 봐요. 정답 묶음을 위에 펼쳐 뒀어요";
    }
  }
  $("nm-grid").addEventListener("click", e => {
    const b = e.target.closest(".nm-tile"); if (!b || st.done) return;
    const w = b.dataset.w;
    if (sel.includes(w)) sel = sel.filter(x => x !== w); else if (sel.length < 4) sel.push(w);
    render();
  });
  $("nm-clear").onclick = () => { sel = []; render(); };
  $("nm-shuffle").onclick = () => { order = order.map(w => [Math.random(), w]).sort((a, b) => a[0] - b[0]).map(x => x[1]); st.order = order; HP.saveState(G, st); render(); };
  $("nm-submit").onclick = () => {
    const key = [...sel].sort().join("|");
    if (st.tries.some(t => [...t].sort().join("|") === key)) { HP.toast("이미 골라 본 조합이에요"); return; }
    st.tries.push([...sel]);
    const gs = sel.map(groupOf), counts = {};
    gs.forEach(g => counts[g] = (counts[g] || 0) + 1);
    const top = Math.max(...Object.values(counts));
    if (top === 4) {
      st.solved.push(gs[0]); sel = [];
      if (st.solved.length === 4) { st.done = st.won = true; HP.record(G, true, st.mistakes + 1); }
    } else {
      st.mistakes++;
      HP.toast(top === 3 ? "하나만 빼면 돼요!" : "묶음이 아니에요");
      document.querySelectorAll(".nm-tile.on").forEach(t => { t.classList.add("shake"); setTimeout(() => t.classList.remove("shake"), 400); });
      if (st.mistakes >= LIVES) {
        st.done = true; HP.record(G, false);
        [0, 1, 2, 3].forEach(i => { if (!st.solved.includes(i)) st.solved.push(i); });
        sel = [];
      }
    }
    HP.saveState(G, st); render();
    if (st.done) setTimeout(showStats, 800);
  };
  function shareText() {
    const rows = st.tries.map(t => t.map(w => ICON[groupOf(w)]).join(""));
    return `하루한판 네묶음 #${HP.num()} ${st.won ? "성공" : "실패"} (실수 ${st.mistakes})\n${rows.join("\n")}`;
  }
  function showStats() {
    HP.modal(`<h2>네묶음 기록</h2>${HP.statsHtml(G, 4, ["완벽", "실수 1", "실수 2", "실수 3"])}<p class="next">다음 문제까지 <b data-cd></b></p><button class="btn primary" id="sh2">결과 공유하기</button>`);
    const cd = document.querySelector("[data-cd]"); const t = () => cd.textContent = HP.fmt(HP.msToNext()); t(); clearInterval(window.__cdT); window.__cdT = setInterval(t, 1000);
    $("sh2").onclick = () => HP.share(shareText(), "nemukkeum.html");
  }
  $("nm-share").onclick = () => HP.share(shareText(), "nemukkeum.html");
  $("nm-stats").onclick = showStats;
  $("nm-help").onclick = () => HP.modal($("nm-howto").innerHTML);
  render();
  if (!st.tries.length && !HP.store.get("seen:" + G)) { HP.store.set("seen:" + G, 1); $("nm-help").click(); }
})();
