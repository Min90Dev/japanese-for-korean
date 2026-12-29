// 오프닝만 빠르게 검사: 첫 실행 표시, 장면마다 화면 찍기, 제목 카드, 시작하기 → 처음 화면
import { open, shot, sleep, errors, net, b, DIST } from './lib.mjs';
const pg = await open(DIST + '/' + process.argv[2]);
await sleep(500);
if (!(await pg.evaluate(() => document.getElementById('opening').classList.contains('on')))) errors.push('opening not shown');
const n = await pg.evaluate(() => CONF.opening.length);
for (let i = 0; i < n; i++) { await sleep(900); await shot(pg, 'o-' + i); await pg.click('#opening'); }
await sleep(1500); await shot(pg, 'o-title');
await pg.$eval('#opGo', x => x.click()); await sleep(300);
if (!(await pg.evaluate(() => document.getElementById('title').classList.contains('on')))) errors.push('title not shown after opening');
if (!(await pg.evaluate(() => __G.meta().op))) errors.push('opening seen flag not saved');
console.log('scenes', n, 'errors', errors, 'net', net);
await b.close();
