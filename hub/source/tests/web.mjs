// 아이폰용 웹 앱(PWA) 검사: node tests/web.mjs <web폴더> [화면폴더]
// BROWSER=webkit(기본, 아이폰 15 흉내) 또는 chromium. PLAYWRIGHT=playwright의 index.mjs 경로, CHROME=크롬 실행 파일(크로미움일 때).
// 내 컴퓨터(localhost)에 웹 폴더를 띄워 서비스 워커·오프라인·저장·편 열기·읽어주기 다리·뒤로 가기·노치 여백·확대 방지를 본다.
import fs from 'fs'; import path from 'path'; import http from 'http';
const env = process.env;
const DIR = path.resolve(process.argv[2] || 'dist/web'); const SHOTS = path.resolve(process.argv[3] || 'web-shots');
fs.mkdirSync(SHOTS, { recursive: true });
const pw = await import(env.PLAYWRIGHT || 'playwright');
const BR = env.BROWSER || 'webkit';
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(DIR, p); if (!f.startsWith(DIR) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));
const BASE = `http://localhost:${srv.address().port}/`;
const dev = pw.devices['iPhone 15'];
const launch = BR === 'webkit' ? pw.webkit.launch() : pw.chromium.launch({ executablePath: env.CHROME, args: (env.CHROME_ARGS || '').split(' ').filter(Boolean) });
const b = await launch;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
for (const hub of ['hub1', 'hub2']) {
  console.log(`== ${hub} (${BR})`);
  const errors = [], ext = [];
  const ctx = await b.newContext({ ...dev, ...(BR === 'webkit' ? {} : { defaultBrowserType: undefined }) });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  pg.on('request', r => { const u = r.url(); if (!u.startsWith(BASE) && !/^(data|about|blob):/.test(u)) ext.push(u); });
  await pg.goto(BASE + hub + '/'); await sleep(800);
  ok(await pg.$$eval('.story', e => e.length) === 5, '이야기 카드 5개가 보임');
  ok(await pg.evaluate(() => !!document.querySelector('link[rel=manifest]') && !!document.querySelector('link[rel=apple-touch-icon]') && document.querySelector('meta[name=apple-mobile-web-app-capable]').content === 'yes'), '홈 화면 앱 머리말(매니페스트·아이콘·apple 메타)');
  ok(await pg.evaluate(() => !!document.getElementById('a2hs')), '사파리에서 홈 화면 추가 안내가 뜸');
  await pg.screenshot({ path: `${SHOTS}/${hub}-${BR}-01-safari.png` });
  // 서비스 워커
  const swOk = await pg.evaluate(async () => { if (!('serviceWorker' in navigator)) return 'none'; const r = await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(() => r(null), 15000))]); return r ? r.scope : 'timeout'; });
  ok(typeof swOk === 'string' && swOk.endsWith('/' + hub + '/'), '서비스 워커 등록 (' + swOk + ')');
  await pg.reload(); await sleep(800);
  ok(await pg.evaluate(() => !!navigator.serviceWorker.controller), '다시 열면 서비스 워커가 맡음');
  const cached = await pg.evaluate(async () => { const ks = await caches.keys(); return ks; });
  ok(cached.some(k => k.startsWith('tonghae-' + hub + '-web-')), '캐시 이름 ' + cached.join(','));
  // 오프라인
  await ctx.setOffline(true);
  await pg.reload(); await sleep(1000);
  ok(await pg.$$eval('.story', e => e.length) === 5, '인터넷을 끊고 다시 열어도 모음집이 열림');
  // 저장
  await pg.click('nav [data-tab="reward"]'); await sleep(300);
  const key = hub === 'hub1' ? 'ssumtong-hub1.v1' : 'ssumtong-hub2.v1';
  await pg.reload(); await sleep(800);
  ok(await pg.evaluate(k => { try { return JSON.parse(localStorage.getItem(k)).tab; } catch (e) { return null; } }, key) === 'reward', '저장(' + key + ')이 다시 열어도 남음');
  await pg.click('nav [data-tab="story"]'); await sleep(300);
  // 편 열기 (오프라인 그대로)
  const free = await pg.$eval('[data-play]', e => e.dataset.play);
  await pg.click(`[data-play="${free}"]`);
  const fr = () => pg.frames().find(f => f !== pg.mainFrame());
  for (let i = 0; i < 80 && !(fr() && await fr().evaluate(() => !!window.__G).catch(() => false)); i++) await sleep(100);
  ok(!!fr() && await fr().evaluate(() => !!window.__G), '이야기가 오프라인에서도 열림');
  await sleep(1200); await pg.screenshot({ path: `${SHOTS}/${hub}-${BR}-02-opening.png` });
  // 읽어주기 다리: 말한 것을 가로채 확인. 일본어 목소리가 있으면 그 목소리로, 목록이 아직 비어 있으면(사파리가 늦게 줄 때) lang만 정해 읽고,
  // 목록은 왔는데 일본어 목소리가 없으면(검사용 리눅스 WebKit 등) 편이 "읽어주기 없음" 안내를 띄우게 0을 돌려줘야 함.
  const tts = await fr().evaluate(async () => {
    const said = []; const orig = speechSynthesis.speak.bind(speechSynthesis), gv = speechSynthesis.getVoices.bind(speechSynthesis);
    speechSynthesis.speak = u => { said.push({ t: u.text, lang: u.lang, rate: u.rate, voice: u.voice ? u.voice.lang : null }); };
    const hasJa = gv().some(v => /^ja/i.test(v.lang)), n = gv().length;
    const st = window.Android && Android.web ? Android.ttsState() : -1;
    if (st === 1) Android.speak('こんにちは', 0.9);
    // 목록이 빈 경우 흉내
    speechSynthesis.getVoices = () => [];
    const st0 = Android.ttsState(); if (st0 === 1) Android.speak('ありがとう', 1);
    await new Promise(r => setTimeout(r, 200)); speechSynthesis.speak = orig; speechSynthesis.getVoices = gv; Android.ttsState();
    return { web: !!(window.Android && Android.web), n, hasJa, st, st0, said };
  });
  const s1 = tts.said.find(x => x.t === 'こんにちは'), s2 = tts.said.find(x => x.t === 'ありがとう');
  ok(tts.web && (tts.hasJa || tts.n === 0 ? tts.st === 1 && s1 && s1.lang === 'ja-JP' && Math.abs(s1.rate - 0.9) < 0.01 : tts.st === 0 && !s1), '읽어주기 다리: 목소리 ' + tts.n + '개, 일본어 ' + (tts.hasJa ? '있음' : '없음') + ' → ' + (tts.st === 1 ? '읽음' : '없음 안내'));
  ok(tts.st0 === 1 && s2 && s2.lang === 'ja-JP', '목소리 목록이 늦게 와도(빈 목록) 일본어로 읽음');
  // 편 안 입력칸이 16px 이상(아이폰이 확대하지 않게)
  await pg.evaluate(() => window.__back()); await sleep(500);
  const fs16 = await fr().evaluate(() => { const i = document.querySelector('input'); return i ? parseFloat(getComputedStyle(i).fontSize) : 99; });
  ok(fs16 >= 16, '편 안 이름 칸 글씨 ' + fs16 + 'px (16 이상이면 확대 안 됨)');
  // 편의 진짜 🔊 버튼이 다리를 거쳐 일본어로 읽는지 (일본어 목소리가 없는 검사 환경에서는 빈 목록으로 흉내)
  const real = await fr().evaluate(async () => {
    const said = []; speechSynthesis.speak = u => said.push({ t: u.text, lang: u.lang });
    if (!speechSynthesis.getVoices().some(v => /^ja/i.test(v.lang))) speechSynthesis.getVoices = () => [];
    const q = s => document.querySelector(s); const w = ms => new Promise(r => setTimeout(r, ms));
    if (q('#bNew')) { q('#bNew').click(); await w(400); }
    for (let i = 0; i < 12 && !q('[data-say]'); i++) { const n = q('[data-q="0"]:not([disabled])') || q('[data-s="0"]') || q('[data-b="0"]') || q('#bNext'); if (!n) break; n.click(); await w(250); }
    const b = q('[data-say]'); if (!b) return { none: true };
    b.click(); await w(200); return { said };
  });
  ok(real.said && real.said.length >= 1 && real.said[0].lang === 'ja-JP' && /[\u3040-\u30ff\u4e00-\u9fff]/.test(real.said[0].t), '편의 🔊 버튼 → 일본어로 읽기 ' + JSON.stringify(real).slice(0, 120));
  await pg.screenshot({ path: `${SHOTS}/${hub}-${BR}-02b-reading.png` });
  // 뒤로 가기(사파리 스와이프): 모음집을 떠나지 않음
  const url0 = pg.url();
  for (let i = 0; i < 4 && await pg.evaluate(() => document.getElementById('game').classList.contains('on')); i++) { await pg.goBack().catch(() => {}); await sleep(600); }
  ok(pg.url().startsWith(BASE + hub) && !(await pg.evaluate(() => document.getElementById('game').classList.contains('on'))), '뒤로 가기로 이야기를 닫아도 모음집에 남음 (' + url0 + ' → ' + pg.url() + ')');
  ok(await pg.$$eval('.story', e => e.length) === 5, '닫은 뒤 모음집 첫 화면');
  // 노치·홈 막대 여백 규칙
  ok(await pg.evaluate(() => [...document.styleSheets].some(s => { try { return [...s.cssRules].some(r => /safe-area-inset-bottom/.test(r.cssText)); } catch (e) { return false; } })), '노치·홈 막대 여백(safe-area) CSS');
  // 가로 화면
  await pg.setViewportSize({ width: dev.viewport.height, height: dev.viewport.width }); await sleep(400);
  await pg.screenshot({ path: `${SHOTS}/${hub}-${BR}-03-landscape.png` });
  await ctx.setOffline(false);
  ok(errors.length === 0, '스크립트 오류 0 ' + errors.slice(0, 3).join(' | '));
  ok(ext.length === 0, '바깥 네트워크 요청 0 ' + ext.slice(0, 3).join(' '));
  await ctx.close();
}
await b.close(); srv.close();
console.log(fails ? `FAILED ${fails}` : 'ALL PASS');
process.exit(fails ? 1 : 0);
