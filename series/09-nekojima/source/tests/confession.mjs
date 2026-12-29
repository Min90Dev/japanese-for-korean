// 고백 대답과 결말이 맞는지 검사 (2026-12-29, 버전 1.2에서 추가)
// node confession-test.mjs <빌드된 게임 HTML> [판 수]
// 헤드리스 크롬으로 게임 HTML을 열고 window.BOOK의 결말 규칙을 직접 시험한다.
//  1) routeEnd 표: 일본어 고백(k) 줄에 한국어 결말(3·6·9)이 없고, 한국어 고백(l) 줄에 일본어 결말(1·2·5·8)이 없고,
//     숨김(r) 줄에 고백 결말(1·2·3·5·6·8·9)이 없어야 한다.
//  2) resolve 무작위 시험: 호감·플래그·이해도·도전 성공률을 무작위로 만들어 여러 번 결말을 고르고,
//     루트 결말이 나오면 번호가 고백 대답과 맞는지 본다. 특히 A 갈림·높은 호감·한국어 고백은 늘 3번이어야 한다.
// 필요한 것: CHROMIUM_JS(@sparticuz/chromium build/index.js), PLAYWRIGHT(playwright index.mjs)
import path from 'path';
const env = process.env;
const file = path.resolve(process.argv[2] || ''); const N = +(process.argv[3] || 200000);
const chromium = (await import(env.CHROMIUM_JS || '/home/user/t/node_modules/@sparticuz/chromium/build/index.js')).default;
const { chromium: pw } = await import(env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright/index.mjs');
const b = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const pg = await (await b.newContext()).newPage();
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto('file://' + file);
await pg.waitForFunction(() => window.BOOK && window.BOOK.resolve, null, { timeout: 15000 });
const res = await pg.evaluate((N) => {
  const B = window.BOOK, bad = [];
  const OK = { k: [1, 2, 5, 8, 10], l: [3, 6, 9, 11], r: [4, 7, 10, 11] };
  for (const [key, list] of Object.entries(B.routeEnd)) {
    const fin = key.split(',')[1];
    for (const n of list) if (!OK[fin].includes(n)) bad.push('table ' + key + ' -> ' + n);
  }
  const LI = B.LI || Object.keys(B.hi);
  let s = 12345; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const hash = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
  let routeEnds = 0, aKoHi = 0; const seen = {};
  for (let i = 0; i < N; i++) {
    const R = LI[Math.floor(rnd() * LI.length)], aff = {};
    LI.forEach(k => aff[k] = Math.floor(rnd() * ((B.hi[k] || 40) * 1.6)));
    const flv = {}; const fl = new Proxy(flv, { get: (o, k) => (typeof k === 'string' ? (o[k] ??= Math.floor(rnd() * 20)) : undefined) });
    const fin = ['k', 'l', 'r'][Math.floor(rnd() * 3)], br = rnd() < 0.5 ? 'A' : 'B';
    const tot = 60, ok = Math.floor(rnd() * 61), spn = 1 + Math.floor(rnd() * 10), spok = Math.floor(rnd() * (spn + 1));
    const st = { route: R, aff, fl, fin, br, tot, ok, sp: { ok: spok, ng: spn - spok }, spOk: spok, spTot: spn };
    const seed = rnd();
    const id = B.resolve(st, salt => hash(seed + ':' + salt));
    seen[id] = 1;
    const m = id.match(new RegExp('^E_' + R + '(\\d+)$'));
    if (!m) continue;
    routeEnds++;
    const n = +m[1];
    if (!OK[fin].includes(n)) bad.push(`resolve ${id} fin=${fin} br=${br}`);
    if (br === 'A' && fin === 'l' && aff[R] >= B.hi[R]) { aKoHi++; if (n !== 3) bad.push(`A,l,hi -> ${id}`); }
  }
  return { bad: bad.slice(0, 20), nbad: bad.length, routeEnds, aKoHi, kinds: Object.keys(seen).length };
}, N);
await b.close();
console.log(path.basename(file), `route endings ${res.routeEnds}, A·높은 호감·한국어 고백 ${res.aKoHi}, 다른 결말 ${res.kinds}가지`);
if (errs.length) console.log('page errors:', errs.slice(0, 5));
if (res.nbad) { console.log('FAIL', res.nbad, res.bad.join('\n')); process.exit(1); }
console.log('OK: 고백 대답과 결말이 모두 맞음');
