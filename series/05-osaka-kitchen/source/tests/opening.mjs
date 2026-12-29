// 오프닝 전체 재생: 첫 실행 자동 재생 → 장면이 저절로 넘어가 처음 화면으로 끝나는지, 오프닝 다시 보기 버튼, 걸린 시간
import { open, shot, sleep, errors, net, b, HTML } from './lib.mjs';
const pg = await open(HTML);
const t0 = Date.now(); let n = 0, last = '';
while (Date.now() - t0 < 70000) {
  const s = await pg.evaluate(() => ({ on: document.querySelector('#opening').classList.contains('on'), cap: document.querySelector('#opCap').innerText, svg: document.querySelectorAll('#opStage svg').length }));
  if (!s.on) break;
  if (s.cap !== last) { last = s.cap; n++; if (!s.svg) errors.push('scene without art ' + n); await sleep(900); await shot(pg, 'op-' + n); }
  await sleep(250);
}
const secs = Math.round((Date.now() - t0) / 1000);
const title = await pg.evaluate(() => document.querySelector('#title').classList.contains('on'));
const seen = await pg.evaluate(() => __G.meta().opSeen);
await pg.click('#bOp'); await sleep(500);
const replay = await pg.evaluate(() => document.querySelector('#opening').classList.contains('on'));
await pg.click('#opSkip');
console.log({ scenes: n, secs, endedOnTitle: title, opSeen: seen, replayButton: replay, errors, net });
await b.close();
