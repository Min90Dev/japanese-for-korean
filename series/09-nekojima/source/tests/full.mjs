// 실제 화면 버튼을 눌러 처음부터 결말까지 플레이한다. 루트 4개 + 자동, 고백 3가지.
// node tests/full.mjs <dist 안 html 이름> [루트 계획]. 첫 실행 오프닝 → 건너뛰기 → 처음 화면도 확인한다.
import { open, shot, sleep, errors, net, b, ROOT, krFont } from './lib.mjs';
const pg = await open(ROOT + '/dist/' + process.argv[2]);
await sleep(600);
if (!(await pg.evaluate(() => document.querySelector('#opening').classList.contains('on')))) errors.push('opening not shown on first launch');
await shot(pg, 'f-op1');
await sleep(4800); await shot(pg, 'f-op2');
await pg.click('#opStage'); await sleep(1200); await shot(pg, 'f-op3');
await pg.click('#opSkip'); await sleep(300);
if (!(await pg.evaluate(() => document.querySelector('#title').classList.contains('on')))) errors.push('skip did not reach title');
await pg.reload(); await sleep(400);
if (await pg.evaluate(() => document.querySelector('#opening').classList.contains('on'))) errors.push('opening shown again after seen');
await krFont(pg);
await shot(pg, 'f-title', true);
// 첫 화면에서 이름을 넣고 '처음부터' 버튼으로 시작
await pg.fill('#tName', '지민'); await pg.click('#bNew'); await sleep(200);
const results = [];
const plans = (process.argv[3] || 'A,K,R,Z,auto,Z').split(',');
for (let k = 0; k < plans.length; k++) {
  const R = plans[k];
  if (k > 0) await pg.evaluate(() => { __G.st = __G.newState('지민'); __G.goPage(BOOK.start); });
  let pages = 0, end = null, guard = 0, spells = 0;
  while (guard++ < 500) {
    await sleep(20);
    const s = await pg.evaluate(() => ({ id: __G.st.page, end: !!document.querySelector('.endcard'), q: !!document.querySelector('[data-q="0"]:not([disabled])'), sp: document.querySelectorAll('[data-s]').length, r: document.querySelectorAll('[data-r]').length, svg: document.querySelectorAll('#rBody .pn svg').length, pn: document.querySelectorAll('#rBody .pn').length, raw: /\{N\}|\[[ぁ-ん]+\]/.test(document.querySelector('#rBody').innerText) }));
    if (s.svg !== s.pn) errors.push(`${s.id} panels ${s.pn} svg ${s.svg}`);
    if (s.raw) errors.push(`${s.id} raw markup shown`);
    if (s.end) { end = s.id; break; }
    if (s.q) {
      if (k % 2 && Math.random() < 0.3) await pg.click('[data-q="1"]');
      await pg.click('[data-q="0"]'); await pg.waitForSelector('[data-r], [data-s], #bNext', { timeout: 5000 }); pages++;
      if (k === 0 && pages === 2) await shot(pg, 'f-solved', true);
      continue;
    }
    if (s.sp) {
      const ok = k < 5 ? Math.random() < 0.8 : Math.random() < 0.4;
      await pg.click(`[data-s="${ok ? 0 : 1 + (spells % 3)}"]`); spells++;
      await pg.waitForSelector('#bNext', { timeout: 5000 });
      if (k === 0 && spells === 1) await shot(pg, 'f-spell', true);
    } else if (s.r) {
      const ri = await pg.evaluate(([R, k]) => {
        const p = BOOK.pages[__G.st.page];
        let j = p.r.findIndex(r => (r[2] || '').includes('route:' + R));
        if (j < 0 && R !== 'auto') j = p.r.findIndex(r => new RegExp(R + '[23]').test(r[2] || ''));
        if (j < 0 || (k >= 5 && Math.random() < 0.4)) j = Math.floor(Math.random() * p.r.length);
        if (/fin:/.test(p.r[0][2] || '')) j = k % 3;
        return j;
      }, [R, k]);
      await pg.click(`[data-r="${ri}"]`); await pg.waitForSelector('#bNext', { timeout: 5000 });
      if (k === 0 && pages === 3) await shot(pg, 'f-react', true);
    }
    await pg.click('#bNext');
  }
  const st = await pg.evaluate(() => ({ route: __G.st.route, aff: __G.st.aff, ok: __G.st.ok, tot: __G.st.tot, sp: __G.st.sp, fin: __G.st.fin, br: __G.st.br }));
  results.push({ plan: R, pages, end, ...st }); console.log(JSON.stringify(results[results.length - 1]));
  if (k < 2) await shot(pg, 'f-end-' + k, true);
}

for (const id of (process.env.PAGES || 'c1_07,A5_02').split(',')) { await pg.evaluate(id => __G.goPage(id), id); await sleep(200); await shot(pg, 'f-' + id, true); }
await pg.evaluate(() => __G.album()); await sleep(200); await shot(pg, 'f-album', true);
await pg.evaluate(() => __G.vocab()); await sleep(200); await shot(pg, 'f-vocab');
await pg.evaluate(() => __G.chapters()); await sleep(200); await shot(pg, 'f-chapters');
await pg.evaluate(() => __G.settings()); await sleep(200); await shot(pg, 'f-settings');
await pg.evaluate(() => { document.querySelector('#modal').classList.remove('on'); __G.titleScreen(); }); await pg.click('#bOp'); await sleep(2500); await shot(pg, 'f-op-replay'); await pg.click('#opSkip'); await sleep(200);
if (!(await pg.evaluate(() => document.querySelector('#title').classList.contains('on')))) errors.push('replay skip failed');
const got = await pg.evaluate(() => Object.keys(__G.meta().endings).length);
console.log('album', got, 'errors', errors, 'net', net);
await b.close();
