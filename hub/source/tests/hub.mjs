// 헤드리스 크롬으로 통합 앱을 실제로 눌러 보는 검사: node tests/hub.mjs <hub1|hub2> [shots폴더]
// 이야기 열기(오프닝 포함) → 몇 쪽 플레이(골드) → 결말 → 보상·옷 → 상점(시험 구매·골드 구매) → 결말 체험(8장부터 결말까지) → 저장 되돌림 확인 → 뒤로 가기
import fs from 'fs'; import path from 'path';
import { open, b, errors, net, sleep } from './lib.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'hubs.json'), 'utf8'));
const hub = CFG.hubs.find(x => x.id === (process.argv[2] || 'hub1'));
const SHOTS = process.argv[3] || path.join(ROOT, '..', 'screens');
fs.mkdirSync(SHOTS, { recursive: true });
const file = path.join(ROOT, '..', 'dist', hub.file + '.html');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const pg = await open(file, 412, 860);
const shot = n => pg.screenshot({ path: `${SHOTS}/${hub.id}-${n}.png` });
await sleep(500);
await shot('01-stories');
ok(await pg.$$eval('.story', e => e.length) === 5, '이야기 카드 5개');
ok(await pg.$$eval('.story.locked', e => e.length) === 3, '잠긴 이야기 3개 (스토리 팩)');
const free = hub.free[0];
// 이야기 열기
await pg.click(`[data-play="${free}"]`);
const fr = () => pg.frames().find(f => f !== pg.mainFrame());
for (let i = 0; i < 60 && !(fr() && await fr().evaluate(() => !!window.__G).catch(() => false)); i++) await sleep(100);
ok(!!fr(), '이야기가 모음집 안에서 열림');
await sleep(1200);
await shot('02-opening');
const opOn = await fr().evaluate(() => !!(document.querySelector('#op.on,#opening.on') || (window.OPENING && window.OPENING.on) || (window.OP && window.OP.on && window.OP.on())));
ok(opOn, '처음 열면 그 편 오프닝이 재생됨');
await pg.evaluate(() => window.__back()); await sleep(500);
ok(await fr().evaluate(() => !!document.querySelector('#title.on')), '뒤로 가기로 오프닝 넘기고 첫 화면');
// 단계 자동 설정 (입문: 후리가나 켬, 0.7배)
ok(await fr().evaluate(() => window.__G.meta().set.rate) === 0.7, '내 단계(입문)에 맞춰 읽기 속도 0.7');
await fr().evaluate(() => document.querySelector('#bNew').click()); await sleep(400);
await shot('03-reading');
// 자동 플레이: 정답과 첫 대답을 골라 30쪽
async function step() {
  return fr().evaluate(() => {
    const q = s => document.querySelector(s);
    for (const s of ['[data-q="0"]:not([disabled])', '[data-s="0"]', '[data-b="0"]', '[data-w="0"]', '[data-r="0"]', '#bNext']) { const e = q(s); if (e) { e.click(); return s; } }
    if (q('.endcard')) return 'END';
    return null;
  });
}
const g0 = await pg.evaluate(() => window.__HUB.S.gold);
for (let i = 0; i < 90; i++) { const r = await step(); await sleep(r && r.startsWith('[data-q') ? 750 : 120); await pg.evaluate(() => window.__HUB.tick()); }
const g1 = await pg.evaluate(() => window.__HUB.S.gold);
ok(g1 > g0, `플레이 중 골드 획득 (${g0} → ${g1})`);
const n1 = await fr().evaluate(() => window.__G.st.n);
ok(n1 > 15, `쪽이 넘어감 (${n1}쪽째)`);
await shot('04-gold');
// 결말 3개를 바로 보게 해서 보상 확인 (검사용: 결말 쪽으로 바로 이동)
const ends = await fr().evaluate(() => window.BOOK.endList.slice(0, 3));
for (const e of ends) { await fr().evaluate(e => window.__G.goPage(e), e); await sleep(250); await pg.evaluate(() => window.__HUB.tick()); }
await sleep(300);
const p = await pg.evaluate(id => window.__HUB.progress(id), free);
ok(p.n === 3, `결말 3개가 모음집 진행에 잡힘 (${p.n})`);
ok(await pg.evaluate(() => window.__HUB.tickets()) === 1, '결말 3개 → 체험 티켓 1장');
await shot('05-ending');
await pg.click('#gBack'); await sleep(300);
ok(!(await pg.$('#game.on')), '← 모음집 버튼으로 돌아옴');
await shot('06-stories-after');
await pg.click('nav [data-tab="reward"]'); await sleep(200); await shot('07-rewards');
const outfit = CFG.stories[free].outfit;
ok(await pg.evaluate(o => window.__HUB.ITEMS.some(i => i.id === 'out:' + o) && document.querySelectorAll('.li.done').length >= 3, outfit), '보상 목록에 완료 표시');
await pg.click('nav [data-tab="diy"]'); await sleep(200);
ok(await pg.$eval(`[data-slot="out"][data-val="${outfit}"]`, e => e.dataset.ok) === '1', `결말 3개로 ${CFG.stories[free].outfitName} 열림`);
await pg.click(`[data-slot="out"][data-val="${outfit}"]`); await sleep(150);
await pg.click('[data-slot="head"][data-val="ribbon"]'); await sleep(150);
await pg.click('[data-slot="hair"][data-val="long"]'); await sleep(150);
await pg.fill('#dName', '민'); await pg.dispatchEvent('#dName', 'change');
await shot('08-diy');
// 컬렉션
await pg.click('nav [data-tab="coll"]'); await sleep(200); await shot('09-collection');
ok(await pg.$$eval('.face.real', e => e.length) >= 1, '컬렉션에 만난 인물 카드');
ok(await pg.$$eval('.look:not(.off)', e => e.length) === 1, '내가 플레이한 모습 카드 1장');
// 상점
await pg.click('nav [data-tab="shop"]'); await sleep(200); await shot('10-shop');
ok(await pg.$$eval('[data-buy]', e => e.length) === 3, '스토리 팩 시험 구매 버튼 3개');
ok(!(await pg.content()).includes('골드 충전'), '골드를 돈으로 사는 버튼 없음');
const gb = await pg.evaluate(() => window.__HUB.S.gold);
const cheap = await pg.$('[data-gbuy="hairC:pink"]:not([disabled])');
if (cheap) { await cheap.click(); await sleep(100); await pg.click('#mYes'); await sleep(200); ok(await pg.evaluate(() => window.__HUB.S.owned['hairC:pink']) === 1 && (await pg.evaluate(() => window.__HUB.S.gold)) === gb - 120, '골드로 분홍 머리 구매 (120)'); }
else ok(false, `골드가 모자라 구매 검사 못 함 (${gb})`);
const locked = hub.games.find(g => !hub.free.includes(g));
await pg.click(`[data-buy="${locked}"]`); await sleep(100); await pg.click('#mYes'); await sleep(200);
ok(await pg.evaluate(id => !!window.__HUB.S.unlocked[id], locked), '스토리 팩 시험 구매로 열림 (결제 없음)');
// 결말 체험: 내 단계 입문 → 입문·초급 이야기만. 남은 잠긴 이야기 중 고를 수 있는 것
const trialTarget = await pg.evaluate(() => { const H = window.__HUB, S = H.S; const c = Object.values(H.ST).filter(s => !s.free && !S.unlocked[s.id] && (s.level === S.level || s.level === S.level + 1)); return c[0] ? c[0].id : Object.values(H.ST).find(s => !s.free && !S.unlocked[s.id]).id; });
const lvOk = await pg.evaluate(id => { const H = window.__HUB; return H.ST[id].level <= H.S.level + 1; }, trialTarget);
if (!lvOk) { await pg.evaluate(id => { window.__HUB.S.level = Math.max(1, window.__HUB.ST[id].level - 1); }, trialTarget); }
const before = await pg.evaluate(id => { const s = window.__HUB.ST[id]; return [localStorage.getItem(s.pkey), localStorage.getItem(s.mkey)]; }, trialTarget);
await pg.click('nav [data-tab="reward"]'); await sleep(200);
await pg.click('#bTrial'); await sleep(200); await pg.screenshot({ path: `${SHOTS}/${hub.id}-11-trial-pick.png` });
const R = await pg.evaluate(id => window.__HUB.ST[id].LI[1], trialTarget);
await pg.click(`[data-t="${trialTarget}:${R}"]`); await sleep(150); await pg.click('#mYes');
for (let i = 0; i < 80; i++) { await sleep(100); const ready = fr() && await fr().evaluate(() => window.__G && window.__G.st && /8$/.test(window.BOOK.chap[window.__G.st.page] || '')).catch(() => false); if (ready) break; }
const chk = await fr().evaluate(() => window.BOOK.chap[window.__G.st.page]);
ok(chk === R + '8', `체험이 ${R} 루트 8장에서 시작 (${chk})`);
await shot('12-trial');
for (let i = 0; i < 120; i++) { const r = await step(); await sleep(r && r.startsWith('[data-q') ? 750 : 120); await pg.evaluate(() => window.__HUB.tick()); if (r === 'END') break; }
await pg.evaluate(() => window.__HUB.tick());
const reached = await pg.evaluate(() => window.__HUB.S.trial && window.__HUB.S.trial.reached);
ok(!!reached, `체험 결말 도착 (${reached})`);
await shot('13-trial-ending');
await pg.click('#gEnd'); await sleep(300);
const after = await pg.evaluate(id => { const s = window.__HUB.ST[id]; return [localStorage.getItem(s.pkey), localStorage.getItem(s.mkey)]; }, trialTarget);
ok(JSON.stringify(after) === JSON.stringify(before), '체험이 끝나면 그 편 저장(진행·앨범)이 체험 전으로 돌아감');
ok(await pg.evaluate(id => window.__HUB.progress(id).n, trialTarget) === 0, '체험 결말은 결말 수에 들어가지 않음');
ok(await pg.evaluate(() => Object.keys(window.__HUB.S.trialSeen).length) === 1 && await pg.evaluate(() => window.__HUB.tickets()) === 0, '체험 기록 1개, 티켓 사용');
await pg.click('nav [data-tab="coll"]'); await sleep(200);
ok(await pg.$$eval('.face.trial', e => e.length) === 1, '컬렉션에 체험 인물 표시');
await shot('14-collection-trial');
// 뒤로 가기: 탭 → 이야기
await pg.evaluate(() => window.__back()); await sleep(150);
ok(await pg.evaluate(() => window.__HUB.S.tab) === 'story', '뒤로 가기로 이야기 탭');
// 다시 열면 이어하기
await pg.reload(); await sleep(600);
ok(await pg.$eval(`[data-play="${free}"]`, e => e.textContent.includes('이어서')), '다시 열어도 진행 유지 (이어서 하기)');
// 테마
await pg.evaluate(() => { window.__HUB.S.gold += 400; }); await pg.click('nav [data-tab="shop"]'); await sleep(150);
await pg.click('[data-tbuy="night"]'); await sleep(100); await pg.click('#mYes'); await sleep(200);
ok(await pg.evaluate(() => document.documentElement.dataset.theme) === 'night', '테마 구매·적용');
await shot('15-theme');
// 가로 화면
await pg.setViewportSize({ width: 900, height: 500 }); await pg.click('nav [data-tab="story"]'); await sleep(200); await shot('16-landscape');
console.log('errors', errors.length, errors.slice(0, 8)); console.log('network', net.length, net.slice(0, 5));
ok(errors.length === 0, '스크립트 오류 없음'); ok(net.length === 0, '외부 네트워크 요청 없음');
console.log(fails ? `FAILED ${fails}` : 'ALL PASS');
await b.close(); process.exit(fails ? 1 : 0);
