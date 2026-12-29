// 빠른 화면 확인: 첫 실행 오프닝(장면 넘김·건너뛰기), 한자 읽는 법(루비), 루트 첫 쪽, 결말 화면
import { open, shot, sleep, errors, net, b, DIST, GAMEJ } from './lib.mjs';
const pg = await open(DIST + '/' + GAMEJ.file + '.html');
await sleep(700);
const op1 = await pg.evaluate(() => document.querySelector('#op').classList.contains('on'));
await shot(pg, 'q-op1');
await pg.click('#op'); await sleep(900); await shot(pg, 'q-op2');
const n = await pg.evaluate(() => window.OPENING.length);
for (let i = 0; i < n; i++) { await pg.click('#op'); await sleep(250); }
await sleep(1200); await shot(pg, 'q-op-last');
const lastBtn = await pg.evaluate(() => !!document.querySelector('#op .opgo'));
await pg.click('#op .opskip'); await sleep(300);
const closed = await pg.evaluate(() => !document.querySelector('#op').classList.contains('on') && __G.meta().opSeen === 1);
await shot(pg, 'q-title', true);
await pg.reload(); await sleep(600);
const again = await pg.evaluate(() => document.querySelector('#op').classList.contains('on'));
await pg.evaluate(() => { __G.st = __G.newState('지민'); __G.st.solved.c1_06 = 1; __G.goPage('c1_06'); }); await sleep(250); await shot(pg, 'q-ruby');
await pg.evaluate(() => __G.goPage(BOOK.routeStart.A)); await sleep(200); await shot(pg, 'q-route');
await pg.evaluate(() => __G.goPage('E_X1')); await sleep(200); await shot(pg, 'q-x1', true);
const rt = await pg.evaluate(() => document.querySelectorAll('ruby').length);
console.log(JSON.stringify({ openingOnFirstRun: op1, lastSceneStartButton: lastBtn, skipClosesAndRemembers: closed, openingAgainAfterReload: again, ruby: rt, errors, net }));
await b.close();
