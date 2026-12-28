// 빠른 화면 확인: 한자 읽는 법(루비), 루트 장 제목, 결말 화면
import { open, shot, sleep, errors, net, b, ROOT } from './lib.mjs';
const pg = await open(ROOT + '/dist/jamahou.html');
await sleep(300);
await pg.evaluate(() => window.OP && window.OP.stop()); await sleep(450); // 첫 실행 오프닝 닫기
await pg.evaluate(() => { __G.st = __G.newState('지민'); __G.st.solved.c1_05 = 1; __G.goPage('c1_05'); }); await sleep(200); await shot(pg, 'q-ruby');
await pg.evaluate(() => __G.goPage('A5_01')); await sleep(200); await shot(pg, 'q-route');
await pg.evaluate(() => __G.goPage('E_X1')); await sleep(200); await shot(pg, 'q-x1', true);
const rt = await pg.evaluate(() => document.querySelectorAll('ruby').length);
console.log('ruby', rt, 'errors', errors, 'net', net);
await b.close();
