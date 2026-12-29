// 편마다 HTML을 헤드리스로 열어 통합 앱에 필요한 정보를 꺼낸다 → build/data/NN.json
// (저장 키, 결말 목록·제목, 루트 인물, 8장 시작 쪽, 인물 얼굴 그림, 첫 화면 그림, 글 난이도 지표)
import fs from 'fs'; import path from 'path';
import { open, b, errors, sleep } from '../tests/lib.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
for (let n = 1; n <= 10; n++) {
  const id = String(n).padStart(2, '0');
  const pg = await open(path.join(ROOT, 'games', id + '.html'));
  await sleep(600);
  const d = await pg.evaluate(() => {
    const B = window.BOOK, ART = window.ART, G = window.__G;
    const W = window, mkey = W.GAME ? W.GAME.mkey : W.CONF ? 'ssumtong-ja.' + W.CONF.id + '.meta.v1' : (W.THEME || W.CFG || W.CONFIG).key + '.meta.v1';
    const pkey = W.GAME ? W.GAME.key : mkey.replace(/\.meta\.v1$/, '.v1');
    const LI = B.LI || [...new Set(B.endList.map(e => (e.match(/^E_([A-Z])\d+$/) || [])[1]).filter(Boolean))];
    const ch8 = {}, ch8n = {};
    LI.forEach(R => { const s = B.chOrder.find(p => B.chap[p] === R + '8'); ch8[R] = s; ch8n[R] = Object.keys(B.chap).filter(p => B.chap[p] === R + '8').length; });
    const face = R => { try { return ART.panel(200, 200, 'sparkle', [[R, 'h']], 'face'); } catch (e) { return ''; } };
    // 글 난이도: 본편 쪽 일본어 칸의 한자 비율과 평균 길이 (장마다)
    const RUBY = /([\u4e00-\u9fff\u3005\u3006\u30f6]+)\[([\u3040-\u30ff]+)\]/g;
    let chars = 0, kanji = 0, lines = 0;
    Object.values(B.pages).forEach(p => (p.p || []).forEach(pn => { if (!pn.jp) return; const s = pn.jp.replace(RUBY, (m, k) => k).replace(/\{N[^}]*\}/g, ''); lines++; chars += s.length; kanji += (s.match(/[\u4e00-\u9fff]/g) || []).length; }));
    G.titleScreen();
    const title = document.querySelector('#tTitle').textContent, sub = document.querySelector('#tSub').textContent;
    const hero = document.querySelector('#titleHero').innerHTML;
    const themeColor = getComputedStyle(document.body).backgroundColor;
    return {
      mkey, pkey, title, sub, hero, themeColor, LI,
      cast: Object.fromEntries(LI.map(R => [R, { name: (ART.C[R] || {}).name || R, face: face(R) }])),
      ch8, ch8n, hi: B.hi, start: B.start,
      endList: B.endList, endTitle: Object.fromEntries(B.endList.map(e => [e, B.pages[e].title])),
      endGroups: B.endGroups.map(g => ({ name: g.name, ids: g.ids })),
      pages: Object.keys(B.pages).length, chapters: B.chOrder.length,
      text: { lines, avgLen: +(chars / lines).toFixed(2), kanjiRatio: +(kanji / chars).toFixed(4) },
      hasNewState: typeof G.newState === 'function', state0: JSON.stringify(G.newState('X')),
    };
  });
  fs.writeFileSync(path.join(ROOT, 'build/data', id + '.json'), JSON.stringify(d));
  console.log(id, d.title, d.pkey, d.mkey, 'LI', d.LI.join(''), 'ends', d.endList.length, 'ch8', JSON.stringify(d.ch8n), 'text', JSON.stringify(d.text), 'cast', Object.values(d.cast).map(c => c.name).join('/'), 'face', Object.values(d.cast).map(c => c.face.length).join(','));
  await pg.context().close();
}
console.log('errors', errors.length, errors.slice(0, 5));
await b.close();
