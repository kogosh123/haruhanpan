// 페이지 만들기: node scripts/build.mjs  (site/ 에 html 생성)
import fs from "node:fs";
const BASE = "https://kogosh123.github.io/haruhanpan/";
const out = p => new URL("../site/" + p, import.meta.url);
const V = Date.now().toString(36);

const head = ({ title, desc, path = "", theme = "#FF6B4A" }) => `<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="${theme}">
<link rel="canonical" href="${BASE}${path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="하루한판">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
<meta property="og:url" content="${BASE}${path}"><meta property="og:image" content="${BASE}assets/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="하루한판 · 매일 새로 열리는 한국어 퍼즐">
<meta property="og:locale" content="ko_KR"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://cdn.jsdelivr.net">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="assets/style.css?v=${V}">
</head><body>`;

const top = (game) => `<header class="top"><a class="brand" href="./"><span class="logo" aria-hidden="true">한</span>하루한판</a>${game ? `<nav class="tools">${game}</nav>` : ""}</header>`;
const tools = p => `<button id="${p}-help" class="ic" aria-label="하는 방법">?</button><button id="${p}-stats" class="ic" aria-label="내 기록"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg></button>`;
const foot = `<footer class="foot"><p>매일 밤 12시(한국 시간)에 새 문제가 열려요.</p><p><a href="about.html">하루한판 소개</a> · <a href="privacy.html">개인정보 처리</a></p><p class="small">하루한판은 개인이 만든 무료 퍼즐 사이트예요. 기록은 이 기기의 브라우저에만 저장돼요.</p></footer>`;
const scripts = (...s) => `<script src="assets/data.js?v=${V}"></script><script src="assets/core.js?v=${V}"></script>` + s.map(x => `<script src="assets/${x}?v=${V}"></script>`).join("") + "</body></html>";

const gameHead = (name, color, sub) => `<section class="ghead" style="--g:${color}"><p class="eyebrow">#<span data-num></span> · <span data-date></span></p><h1>${name}</h1><p class="sub">${sub}</p></section>`;

// 홈
fs.writeFileSync(out("index.html"), head({ title: "하루한판 · 매일 새로 열리는 한국어 퍼즐", desc: "두글자, 네묶음, 초성다섯. 하루 한 판씩, 3분이면 끝나는 한국어 퍼즐. 결과는 카톡으로 자랑하기." }) + top() + `
<main class="wrap home">
  <section class="hero">
    <p class="eyebrow"><span data-date></span> · 오늘의 판 #<span data-num></span></p>
    <h1>하루 3분,<br>머리 깨우는 한 판</h1>
    <p class="lead">매일 밤 12시에 새 문제가 열려요. 다 풀면 결과를 친구에게 보내 보세요.</p>
    <div class="streak" id="streak" hidden></div>
  </section>
  <section class="games">
    <a class="game" href="dugeulja.html" style="--g:#2BB673" data-g="dugeulja">
      <div class="art" aria-hidden="true"><span>바</span><span>다</span></div>
      <div class="txt"><h2>두글자</h2><p>두 글자 낱말을 6번 안에. 소리 하나하나가 힌트예요.</p><em class="state"></em></div>
    </a>
    <a class="game" href="nemukkeum.html" style="--g:#4C6FFF" data-g="nemukkeum">
      <div class="art grid4" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="txt"><h2>네묶음</h2><p>낱말 16개를 넷씩, 숨은 공통점으로 묶어요.</p><em class="state"></em></div>
    </a>
    <a class="game" href="chosung.html" style="--g:#FF6B4A" data-g="chosung">
      <div class="art" aria-hidden="true"><span>ㅊ</span><span>ㅅ</span></div>
      <div class="txt"><h2>초성다섯</h2><p>초성만 보고 낱말 다섯 개. 힌트는 한 번씩.</p><em class="state"></em></div>
    </a>
  </section>
  <p class="nextline">다음 문제까지 <b data-countdown></b></p>
</main>` + foot + scripts() + `<script>
(function(){
  const G={dugeulja:"두글자",nemukkeum:"네묶음",chosung:"초성다섯"};let done=0,best=0;
  document.querySelectorAll(".game").forEach(a=>{const g=a.dataset.g,s=HP.loadState(g,null),e=a.querySelector(".state");
    if(s&&s.done){done++;e.textContent="오늘 완료 ✓";a.classList.add("done");}else if(s&&((s.guesses||s.tries||s.res||[]).length||s.tries>0)){e.textContent="이어서 풀기";}else{e.textContent="시작하기";}
    best=Math.max(best,HP.liveStreak(g));});
  const el=document.getElementById("streak");
  if(done||best){el.hidden=false;el.innerHTML=(done===3?"오늘 세 판 다 풀었어요":"오늘 "+done+" / 3판")+(best?" · 최고 "+best+"일 연속 중":"");}
})();
</script>`);

// 두글자
fs.writeFileSync(out("dugeulja.html"), head({ title: "두글자 · 하루한판", desc: "두 글자 낱말을 6번 안에 맞혀요. 첫소리, 가운데소리, 받침이 하나씩 힌트가 돼요.", path: "dugeulja.html", theme: "#2BB673" }) + top(tools("dg")) + `
<main class="wrap" id="dg">
  ${gameHead("두글자", "#2BB673", "오늘의 두 글자 낱말을 6번 안에 맞혀 보세요")}
  <div class="hintbar"><span>주제</span><b id="dg-hint"></b><em id="dg-left"></em></div>
  <div id="dg-board" class="dg-board"></div>
  <form id="dg-form" class="ask" autocomplete="off"><input id="dg-input" inputmode="text" lang="ko" maxlength="4" placeholder="두 글자 낱말" aria-label="두 글자 낱말 입력" enterkeyhint="done"><button class="btn primary">확인</button></form>
  <div id="dg-keys" class="keys" aria-label="써 본 자모"></div>
  <div id="dg-end" class="end" hidden><p class="msg"></p><button class="btn primary" id="dg-share">결과 공유하기</button><a class="btn" href="./">다른 판 하러 가기</a></div>
  <template id="dg-howto"><h2>두글자 하는 법</h2><p>두 글자 낱말을 써서 오늘의 낱말을 맞혀요. 기회는 6번이에요.</p>
  <p>글자마다 <b>첫소리 · 가운데소리 · 받침</b> 세 칸에 색이 켜져요.</p>
  <ul class="legend"><li><i class="p-g">ㅂ</i>그 자리에 그 소리가 맞아요</li><li><i class="p-y">ㅏ</i>낱말 어딘가에 있지만 자리가 달라요</li><li><i class="p-x">ㄹ</i>낱말에 없는 소리예요</li></ul>
  <p class="small">받침이 없으면 가운데 점(·)으로 보여요. 둘 다 받침이 없으면 초록이에요.</p></template>
</main>` + foot + scripts("dugeulja.js"));

// 네묶음
fs.writeFileSync(out("nemukkeum.html"), head({ title: "네묶음 · 하루한판", desc: "낱말 16개를 숨은 공통점으로 넷씩 묶어요. 4번 틀리면 끝.", path: "nemukkeum.html", theme: "#4C6FFF" }) + top(tools("nm")) + `
<main class="wrap" id="nm">
  ${gameHead("네묶음", "#4C6FFF", "공통점이 있는 낱말 넷을 골라 묶어 보세요")}
  <div id="nm-grid" class="nm-grid"></div>
  <div id="nm-controls"><p id="nm-lives" class="lives"></p>
  <div class="row3"><button class="btn" id="nm-shuffle">섞기</button><button class="btn" id="nm-clear">선택 해제</button><button class="btn primary" id="nm-submit">묶기</button></div></div>
  <div id="nm-end" class="end" hidden><p class="msg"></p><button class="btn primary" id="nm-share">결과 공유하기</button><a class="btn" href="./">다른 판 하러 가기</a></div>
  <template id="nm-howto"><h2>네묶음 하는 법</h2><p>낱말 16개 속에 공통점이 있는 묶음 네 개가 숨어 있어요.</p><p>넷을 고르고 <b>묶기</b>를 누르세요. 맞으면 묶음 이름이 나와요.</p><p>틀릴 기회는 4번이에요. 셋만 맞으면 "하나만 빼면 돼요"라고 알려 줘요.</p><p class="small">두 묶음에 다 어울려 보이는 낱말도 있어요. 그래도 한 낱말은 한 묶음에만 들어가요.</p></template>
</main>` + foot + scripts("nemukkeum.js"));

// 초성다섯
fs.writeFileSync(out("chosung.html"), head({ title: "초성다섯 · 하루한판", desc: "초성만 보고 낱말 다섯 개를 맞혀요. 한 문제에 기회 3번, 첫 글자 힌트 한 번.", path: "chosung.html", theme: "#FF6B4A" }) + top(tools("cs")) + `
<main class="wrap" id="cs">
  ${gameHead("초성다섯", "#FF6B4A", "초성만 보고 낱말 다섯 개를 맞혀 보세요")}
  <div id="cs-dots" class="dots"></div>
  <div id="cs-play"><div class="qcard"><p class="qmeta"><span id="cs-n"></span><span id="cs-cat" class="chip"></span></p><div id="cs-q" class="cq"></div><p id="cs-left" class="small"></p></div>
  <form id="cs-form" class="ask" autocomplete="off"><input id="cs-input" lang="ko" placeholder="정답 쓰기" aria-label="정답 입력" enterkeyhint="done"><button class="btn primary">확인</button></form>
  <div class="row2"><button class="btn" id="cs-hint">첫 글자 보기</button><button class="btn ghost" id="cs-skip">모르겠어요</button></div></div>
  <div id="cs-end" class="end" hidden><p class="msg"></p><ol id="cs-review" class="review"></ol><button class="btn primary" id="cs-share">결과 공유하기</button><a class="btn" href="./">다른 판 하러 가기</a></div>
  <template id="cs-howto"><h2>초성다섯 하는 법</h2><p>주제와 초성을 보고 낱말을 맞혀요. 하루에 다섯 문제예요.</p><ul class="legend plain"><li>⭐ 힌트 없이 맞힘 (1점)</li><li>🌗 첫 글자를 보고 맞힘 (0.5점)</li><li>▫️ 못 맞힘</li></ul><p>한 문제에 기회는 3번이에요. 별이 3개 이상이면 연속 기록이 이어져요.</p></template>
</main>` + foot + scripts("chosung.js"));

// 소개, 개인정보
const page = (file, title, body) => fs.writeFileSync(out(file), head({ title: title + " · 하루한판", desc: "하루한판 " + title, path: file }) + top() + `<main class="wrap prose"><h1>${title}</h1>${body}</main>` + foot + scripts());
page("about.html", "하루한판 소개", `<p>하루한판은 매일 새로 열리는 한국어 퍼즐 모음이에요. 출근길이나 쉬는 시간에 3분이면 세 판을 다 풀 수 있어요.</p>
<h2>게임</h2><ul><li><b>두글자</b>: 두 글자 낱말을 소리 단위 힌트로 맞혀요.</li><li><b>네묶음</b>: 낱말 16개를 공통점으로 넷씩 묶어요.</li><li><b>초성다섯</b>: 초성만 보고 낱말 다섯 개를 맞혀요.</li></ul>
<h2>문제</h2><p>모든 문제는 하루한판에서 직접 만들었어요. 모든 사람이 같은 날 같은 문제를 풀어요.</p>
<h2>문의</h2><p>틀린 문제나 바라는 점이 있으면 <a href="https://github.com/kogosh123/haruhanpan/issues">여기</a>에 남겨 주세요.</p>`);
page("privacy.html", "개인정보 처리", `<p>하루한판은 회원 가입이 없고, 이름이나 연락처 같은 개인정보를 받지 않아요.</p>
<p>푸는 중인 문제와 기록(몇 판, 연속 기록)은 쓰는 기기의 브라우저 저장소(localStorage)에만 저장돼요. 서버로 보내지 않아요. 브라우저 기록을 지우면 함께 지워져요.</p>
<p>글꼴은 jsDelivr에서 불러와요. 이 과정에서 접속 정보가 해당 서비스에 남을 수 있어요.</p>
<p class="small">바뀌는 내용이 있으면 이 페이지에 먼저 알릴게요. 마지막 수정: 2026년 12월 13일</p>`);
fs.writeFileSync(out("404.html"), head({ title: "페이지를 찾을 수 없어요 · 하루한판", desc: "없는 페이지" }) + top() + `<main class="wrap prose"><h1>페이지를 찾을 수 없어요</h1><p><a class="btn primary" href="./">오늘의 판 하러 가기</a></p></main>` + foot + scripts());
fs.writeFileSync(out("robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);
const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
fs.writeFileSync(out("sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  ["", "dugeulja.html", "nemukkeum.html", "chosung.html", "about.html"].map(p => `<url><loc>${BASE}${p}</loc><lastmod>${today}</lastmod></url>`).join("\n") + "\n</urlset>\n");
fs.writeFileSync(out(".nojekyll"), "");
console.log("built");
