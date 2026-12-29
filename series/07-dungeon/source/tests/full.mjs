// 실제 화면 버튼을 눌러 처음부터 결말까지 플레이한다. node tests/full.mjs [계획: 루트 글자들,auto]
// 첫 실행 오프닝(장면·건너뛰기)도 확인한다.
import { open, shot, sleep, errors, net, b, htmlFile } from './lib.mjs';
const pg = await open(htmlFile());
await sleep(600);
// 오프닝: 첫 실행에 자동으로 뜨는지, 장면 넘기기, 건너뛰기
const op = await pg.evaluate(() => ({ on: !!document.querySelector('#opening'), n: OP.scenes.length }));
if (!op.on) errors.push('opening did not show on first launch');
await shot(pg, 'o-1');
await pg.click('#opening'); await sleep(900); await shot(pg, 'o-2');
const lastIdx = op.n - 1;
for (let i = 2; i < lastIdx; i++) { await pg.click('#opening'); await sleep(120); }
await sleep(1500); await shot(pg, 'o-last');
await pg.click('.op-skip'); await sleep(600);
if (await pg.evaluate(() => !!document.querySelector('#opening'))) errors.push('skip did not close opening');
await shot(pg, 'f-title', true);
const LI = await pg.evaluate(() => BOOK.LI);
await pg.fill('#tName', '지민'); await pg.click('#bNew'); await sleep(200);
const results = [];
const plans = (process.argv[2] || [...LI, 'auto', LI[3]].join(',')).split(',');
for (let k = 0; k < plans.length; k++) {
  const R = plans[k];
  if (k > 0) await pg.evaluate(() => { __G.st = __G.newState('지민'); __G.goPage(BOOK.start); });
  let pages = 0, end = null, guard = 0, ch = 0;
  while (guard++ < 600) {
    await sleep(15);
    const s = await pg.evaluate(() => ({ id: __G.st.page, end: !!document.querySelector('.endcard'), q: !!document.querySelector('[data-q="0"]:not([disabled])'), sp: document.querySelectorAll('[data-s]').length, bt: document.querySelectorAll('[data-b]').length, wi: document.querySelectorAll('[data-w]').length, r: document.querySelectorAll('[data-r]').length, svg: document.querySelectorAll('#rBody .pn svg').length, pn: document.querySelectorAll('#rBody .pn').length, raw: /\{N\}|\[[ぁ-ん]+\]/.test(document.querySelector('#rBody').innerText) }));
    if (s.svg !== s.pn) errors.push(`${s.id} panels ${s.pn} svg ${s.svg}`);
    if (s.raw) errors.push(`${s.id} raw markup shown`);
    if (s.end) { end = s.id; break; }
    if (s.q) {
      if (k % 2 && Math.random() < 0.3) await pg.click('[data-q="1"]');
      await pg.click('[data-q="0"]'); await pg.waitForSelector('[data-r], [data-s], [data-b], [data-w], #bNext', { timeout: 5000 }); pages++;
      if (k === 0 && pages === 2) await shot(pg, 'f-solved', true);
      continue;
    }
    const good = () => k < 5 ? Math.random() < 0.8 : Math.random() < 0.4;
    if (s.bt) { // 전투: 라운드마다 누르고, 다 끝나면 다음
      await pg.click(`[data-b="${good() ? 0 : 1 + (ch % 3)}"]`); ch++; await sleep(60);
      if (k === 0 && ch === 2) await shot(pg, 'f-battle', true);
      if (await pg.$('#bNext')) { if (k === 0 && ch < 4) await shot(pg, 'f-battle-end', true); await pg.click('#bNext'); }
      continue;
    }
    if (s.wi || s.sp) {
      const sel = s.wi ? 'data-w' : 'data-s';
      if (k === 0 && ch === 0) await shot(pg, 'f-wish-q', true);
      await pg.click(`[${sel}="${good() ? 0 : 1 + (ch % 3)}"]`); ch++;
      await pg.waitForSelector('#bNext', { timeout: 5000 });
      if (k === 0 && ch === 1) await shot(pg, 'f-wish', true);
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
  const st = await pg.evaluate(() => ({ route: __G.st.route, aff: __G.st.aff, fl: __G.st.fl, ok: __G.st.ok, tot: __G.st.tot, sp: __G.st.sp, fin: __G.st.fin, br: __G.st.br }));
  results.push({ plan: R, pages, end, ...st }); console.log(JSON.stringify(results[results.length - 1]));
  if (!end) errors.push('no ending for plan ' + R);
  if (k < 2) await shot(pg, 'f-end-' + k, true);
}
// 메뉴 화면들
await pg.evaluate(() => __G.album()); await sleep(150); await shot(pg, 'f-album', true);
await pg.evaluate(() => __G.vocab()); await sleep(150); await shot(pg, 'f-vocab', true);
await pg.evaluate(() => __G.titleScreen()); await sleep(100); await pg.click('#bOp'); await sleep(500);
if (!(await pg.evaluate(() => !!document.querySelector('#opening')))) errors.push('opening replay failed'); await pg.click('.op-skip'); await sleep(500);
await pg.evaluate(() => __G.chapters()); await sleep(150); await shot(pg, 'f-chapters', true);
const ruby = await pg.evaluate(() => { __G.st = __G.newState('지민'); __G.st.solved[BOOK.start] = 1; __G.goPage(BOOK.start); return document.querySelectorAll('ruby').length; });
console.log('endings seen', results.map(r => r.end).join(' '));
console.log('errors', errors.length ? errors : 'none', 'net', net.length ? net : 'none');
await b.close();
process.exit(errors.length || net.length ? 1 : 0);
