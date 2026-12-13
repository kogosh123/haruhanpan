// puzzles.json -> site/assets/data.js (가볍게 감춘 형태; 정답을 한눈에 보이지 않게 하는 정도)
import fs from "node:fs";
const src = JSON.parse(fs.readFileSync(new URL("./puzzles.json", import.meta.url), "utf8"));
for (const g of src.group) for (const grp of g) if (grp.length !== 5) throw new Error("묶음은 이름+4개: " + grp[0]);
for (const g of src.group) { const all = g.flatMap(x => x.slice(1)); if (new Set(all).size !== 16) throw new Error("겹치는 낱말: " + all); }
for (const [w] of src.word) if (!/^[가-힣]{2}$/.test(w)) throw new Error("두 글자 아님: " + w);
const b64 = Buffer.from(JSON.stringify(src), "utf8").toString("base64").split("").reverse().join("");
fs.writeFileSync(new URL("../site/assets/data.js", import.meta.url),
  `/* 문제 데이터: 미리 보면 재미없어요 */\nwindow.__HP="${b64}";\n`);
console.log("word", src.word.length, "group", src.group.length, "chosung", src.chosung.length);
