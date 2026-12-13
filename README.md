# 하루한판

매일 밤 12시(한국 시간)에 새로 열리는 한국어 퍼즐 모음. 두글자, 네묶음, 초성다섯.

- 문제: `scripts/puzzles.json` (모두 직접 만든 문제). 날짜는 `start`부터 하루에 하나씩, 끝나면 처음부터 다시 돌아요.
- 만들기: `node scripts/make-data.mjs && node scripts/build.mjs` → `site/`
- 배포: main에 올리면 GitHub Actions가 GitHub Pages로 올려요.
- 기록은 브라우저 localStorage에만 저장. 서버, 로그인, 광고 없음.
