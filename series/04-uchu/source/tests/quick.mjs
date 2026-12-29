// 빠른 화면 확인: 한자 읽는 법(루비), 루트 장 제목, 특별 결말 화면, 오프닝 첫 장면
import { open, shot, sleep, errors, net, b, DIST } from './lib.mjs';
const pg = await open(DIST + '/' + process.argv[2]);
await sleep(500); await shot(pg, 'q-opening');
await pg.click('#opSkip'); await sleep(200);
await pg.evaluate(() => { __G.st = __G.newState('지민'); __G.st.solved.c1_05 = 1; __G.goPage('c1_05'); }); await sleep(200); await shot(pg, 'q-ruby');
await pg.evaluate(() => __G.goPage(BOOK.routeStart[BOOK.LI[0]])); await sleep(200); await shot(pg, 'q-route');
await pg.evaluate(() => __G.goPage('E_X1')); await sleep(200); await shot(pg, 'q-x1', true);
const rt = await pg.evaluate(() => document.querySelectorAll('ruby').length);
console.log('ruby', rt, 'errors', errors, 'net', net);
await b.close();
