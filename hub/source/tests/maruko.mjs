// 모음집 안에서 각 편 오프닝을 재생해 마루코짱이 나오는지 확인: node tests/maruko.mjs <hub>
import fs from 'fs'; import path from 'path';
import { open, b, errors, sleep } from './lib.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const hub = JSON.parse(fs.readFileSync(path.join(ROOT, 'hubs.json'), 'utf8')).hubs.find(x => x.id === process.argv[2]);
const pg = await open(path.join(ROOT, '..', 'dist', hub.file + '.html'));
await sleep(400);
let bad = 0;
for (const id of hub.games) {
  await pg.evaluate(id => { const S = window.__HUB.S; S.unlocked[id] = 'test'; window.__HUB.openGame(id); }, id);
  let seen = 0;
  for (let i = 0; i < 300 && !seen; i++) {
    await sleep(150);
    const f = pg.frames().find(x => x !== pg.mainFrame());
    seen = f && await f.evaluate(() => { const o = document.querySelector('#op.on,#opening.on,.op.on,[id^=op].on') ; const t = document.body.innerText + (document.querySelector('[id^=op]') ? document.querySelector('[id^=op]').innerHTML : ''); return /마루코/.test(t) ? 1 : 0; }).catch(() => 0);
  }
  if (seen) { await sleep(400); await pg.screenshot({ path: path.join(ROOT, '..', 'screens', `${hub.id}-maruko-${id}.png`) }); }
  console.log(id, seen ? 'PASS 오프닝에 마루코짱' : 'FAIL 마루코짱 못 찾음'); if (!seen) bad++;
  await pg.evaluate(() => window.__HUB.closeGame()); await sleep(200);
}
console.log('errors', errors.length, errors.slice(0, 3)); await b.close(); process.exit(bad ? 1 : 0);
