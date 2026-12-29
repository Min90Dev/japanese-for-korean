// 이야기 데이터 검사 + 무작위 플레이로 결말 도달 확인
// node tests/validate.mjs [runs] [--hi]   (--hi: 루트별 호감 분포를 찍어 문턱값 정하기)
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const { parse } = require(path.join(root, 'build/parse.js'));
const STORY = parse(path.join(root, 'src/story'));
const ctx = { window: { STORY }, console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'src/js/conf.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'src/js/book.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'src/js/art.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'src/js/i18n.js'), 'utf8'), ctx);
const B = ctx.window.BOOK, ART = ctx.window.ART, RE = ctx.window.REACT, CF = ctx.window.CONF;
const LI = CF.li, L = LI.join(''), FL = CF.flags.join('|');
const RX_AFF = new RegExp('^([' + L + '])(-?\\d+)$'), RX_FL = new RegExp('^(' + FL + ')(-?\\d+)$');
const RX_FX = new RegExp('^([' + L + ']-?\\d+|(' + FL + ')-?\\d+|br:[AB]|fin:[klr]|route:(' + LI.join('|') + '|auto)|mg)$');
const issues = [];
const KANJI = /[一-鿿々]/, HANGUL = /[가-힣ㄱ-ㆎ]/;
const RUBY = /([一-鿿々〆ヶ]+)\[([぀-ヿ]+)\]/g;
function checkJp(id, s, what) {
  if (!s) { issues.push(`${id} ${what} empty jp`); return; }
  const bare = s.replace(/\{N\}/g, '').replace(RUBY, '');
  if (KANJI.test(bare)) issues.push(`${id} ${what} kanji without reading: ${s}`);
  if (HANGUL.test(bare)) issues.push(`${id} ${what} hangul in japanese: ${s}`);
  if (/[\[\]]/.test(bare)) issues.push(`${id} ${what} stray bracket: ${s}`);
}
const codeOk = c => ['n', 'x', 'me', 'mg'].includes(c) || ART.C[c];
let story = 0, ends = 0, panels = 0, quiz = 0, spells = 0; const words = new Set();
for (const [id, p] of Object.entries(B.pages)) {
  p.p.forEach((pn, i) => {
    const c = pn.w.split(':')[0];
    if (!codeOk(c)) issues.push(`${id} panel ${i} unknown who ${pn.w}`);
    if (pn.jp != null) checkJp(id, pn.jp, 'panel ' + i);
    if (!pn.ko) issues.push(`${id} panel ${i} no korean`);
    if (pn.ko && /\[[ぁ-ゟァ-ヿ]+\]/.test(pn.ko)) issues.push(`${id} panel ${i} furigana markup in korean text (not rendered): ${pn.ko}`);
    if (pn.o && /cast=/.test(pn.o)) pn.o.replace(/.*cast=/, '').split(/[,;]/)[0] && pn.o.replace(/.*cast=([^;]*).*/, '$1').split(',').forEach(cc => { if (!codeOk(cc.split(':')[0])) issues.push(`${id} opt cast ${cc}`); });
  });
  (p.cast || '').split(/\s+/).filter(Boolean).forEach(cc => { if (!codeOk(cc.split(':')[0])) issues.push(`${id} cast ${cc}`); });
  if (p.end) { ends++; if (!p.title || !p.hint) issues.push(id + ' end missing title/hint'); if (p.p.length < 3 || p.p.length > 6) issues.push(id + ' end panels ' + p.p.length); continue; }
  story++; panels += p.p.length;
  if (p.p.length < 4 || p.p.length > 6) issues.push(`${id} panels ${p.p.length}`);
  if (!p.q) issues.push(id + ' no quiz'); else {
    quiz++;
    if (p.q.length !== 4) issues.push(id + ' quiz options');
    if (new Set(p.q.slice(1)).size !== 3) issues.push(id + ' quiz duplicate options');
  }
  if (!p.w || !p.w.length) issues.push(id + ' no words');
  (p.w || []).forEach(w => { checkJp(id, w[0], 'word'); words.add(w[0]); if (!w[1]) issues.push(id + ' word no meaning'); });
  if (p.s) {
    spells++;
    checkJp(id, p.s.a, 'spell'); p.s.opts.forEach(o => checkJp(id, o, 'spell opt'));
    if (p.s.opts.length !== 3) issues.push(id + ' spell needs 3 wrong options');
    if (p.s.opts.includes(p.s.a)) issues.push(id + ' spell answer in wrong options');
    if (p.r) issues.push(id + ' spell page has replies');
    if (!B.pages[p.s.ok] || !B.pages[p.s.ng]) issues.push(id + ' spell links');
  } else if (!p.r || p.r.length < 2) issues.push(id + ' replies'); else p.r.forEach((r, i) => {
    if (r[1]) checkJp(id, r[1], 'reply ' + i);
    if (r[3]) { const [w, k] = r[3].split(':'); if (!codeOk(w) || !RE[k]) issues.push(`${id} reply ${i} react ${r[3]}`); }
    if (r[4] && !['ROUTE', 'END'].includes(r[4]) && !B.pages[r[4]]) issues.push(`${id} reply go ${r[4]} missing`);
    (r[2] || '').split(/\s+/).filter(Boolean).forEach(tok => { if (!RX_FX.test(tok)) issues.push(`${id} reply ${i} fx ${tok}`); });
  });
  if (p.n && !B.pages[p.n]) issues.push(`${id} n ${p.n} missing`);
  if (!B.seq[id] && !(p.r || []).every(r => r[4])) issues.push(`${id} dead end`);
}
// 오프닝 장면
(CF.opening || []).forEach((sc, i) => {
  if (!ART.BG || !ART.BG[sc.bg]) issues.push(`opening ${i} bg ${sc.bg}`);
  (sc.cast || []).forEach(c => { if (!codeOk(c[0])) issues.push(`opening ${i} cast ${c[0]}`); });
  if (sc.jp) { checkJp('opening ' + i, sc.jp, 'line'); if (!sc.ko) issues.push(`opening ${i} no subtitle`); }
  if (!sc.jp && !sc.nar && !sc.mk) issues.push(`opening ${i} empty`);
});
// 쪽 배경 이름 확인
for (const [id, p] of Object.entries(B.pages)) { if (ART.BG && !ART.BG[p.bg]) issues.push(`${id} bg ${p.bg}`); p.p.forEach((pn, i) => { const m = (pn.o || '').match(/bg=([a-z]+)/); if (m && ART.BG && !ART.BG[m[1]]) issues.push(`${id} panel ${i} bg ${m[1]}`); }); }
// 도달 가능성 (그래프)
const reach = new Set(); const stack = [B.start];
while (stack.length) {
  const id = stack.pop(); if (!id || reach.has(id)) continue; reach.add(id); const p = B.pages[id]; if (!p || p.end) continue;
  const outs = new Set(); (p.r || []).forEach(r => r[4] && outs.add(r[4])); if (B.seq[id] && !(p.r || []).every(r => r[4])) outs.add(B.seq[id]);
  if (p.s) { outs.add(p.s.ok); outs.add(p.s.ng); }
  for (const o of outs) { if (o === 'ROUTE') Object.values(B.routeStart).forEach(x => stack.push(x)); else if (o !== 'END') stack.push(o); }
}
const unreach = Object.keys(B.pages).filter(id => !B.pages[id].end && !reach.has(id));
if (unreach.length) issues.push('unreachable: ' + unreach.join(','));
// 마루코짱(오프닝 안내 요정, src/js/maruko.js) 장면 검사 + 오프닝 길이
{ let mk = 0, opT = 0; (CF.opening || []).forEach((sc, i) => { opT += (sc.t || 3500); if (!sc.mk) return; mk++; if (!/^[hnow]$/.test(sc.mk)) issues.push(`opening ${i} maruko emo ${sc.mk}`); if (!sc.mkSay) issues.push(`opening ${i} maruko no text`); if (sc.mkJp) checkJp('opening ' + i, sc.mkJp, 'maruko'); });
  if (!mk) issues.push('opening has no maruko scene'); if (opT > 45500) issues.push('opening longer than 45s: ' + opT); console.log({ marukoScenes: mk, openingMs: opT }); }
console.log({ story, ends, total: story + ends, panels, quiz, spells, words: words.size, chapters: B.chOrder.length });
console.log(issues.length ? issues.join('\n') : 'no issues');

// ===== 무작위 플레이 =====
const RUNS = +process.argv[2] || 0;
if (RUNS && B.endList.length) {
  const hashStr = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const rnd = (seed, salt) => { let x = (seed ^ hashStr(salt)) >>> 0; x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; };
  const got = {}, affs = {}, lens = []; LI.forEach(k => affs[k] = []);
  for (let k = 0; k < RUNS; k++) {
    const aff = {}, fl = {}; LI.forEach(k => aff[k] = 0); CF.flags.forEach(k => fl[k] = 0);
    const st = { aff, fl, sp: { ok: 0, ng: 0 }, ok: 0, tot: 0, route: null, br: null, fin: null, seed: (Math.random() * 1e9) >>> 0 };
    const skill = Math.random(), magic = Math.random(), bias = LI[k % LI.length], focus = Math.random();
    let id = B.start, guard = 0, n = 0;
    while (guard++ < 500) {
      const p = B.pages[id]; n++;
      if (p.end) { got[id] = (got[id] || 0) + 1; break; }
      if (p.q) { st.tot++; if (Math.random() < skill) st.ok++; }
      let to;
      if (p.s) { const ok = Math.random() < magic; st.sp[ok ? 'ok' : 'ng']++; to = ok ? p.s.ok : p.s.ng; }
      else {
        let j;
        const prefer = p.r.map((r, i) => [i, (r[2].match(new RegExp(bias + '(\\d+)')) || [0, 0])[1] * 1 + (r[2].includes('route:' + bias) ? 9 : 0)]).sort((a, b) => b[1] - a[1]);
        j = Math.random() < focus ? prefer[0][0] : Math.floor(Math.random() * p.r.length);
        const r = p.r[j];
        r[2].split(/\s+/).filter(Boolean).forEach(tok => { let m;
          if ((m = tok.match(RX_AFF))) st.aff[m[1]] += +m[2];
          else if ((m = tok.match(RX_FL))) st.fl[m[1]] += +m[2];
          else if ((m = tok.match(/^br:([AB])$/))) st.br = m[1];
          else if ((m = tok.match(/^fin:([klr])$/))) st.fin = m[1];
          else if ((m = tok.match(/^route:(\w+)$/))) st.route = m[1]; });
        to = r[4] || B.seq[id];
      }
      if (to === 'ROUTE') { let r = st.route; if (!r || r === 'auto') { r = LI.slice().sort((a, b) => st.aff[b] - st.aff[a] || rnd(st.seed, a) - rnd(st.seed, b))[0]; st.route = r; } to = B.routeStart[r]; }
      if (to === 'END') { affs[st.route].push(st.aff[st.route]); (affs.oth = affs.oth || []).push(Math.min(...LI.filter(k => k !== st.route).map(k => st.aff[k]))); to = B.resolve(st, salt => rnd(st.seed, salt)); }
      if (!B.pages[to]) { issues.push('sim broken at ' + id + ' -> ' + to); break; }
      id = to;
    }
    lens.push(n);
  }
  const miss = B.endList.filter(e => !got[e]);
  const q = (a, f) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length * f)]; };
  if (process.argv.includes('--hi')) { console.log('min other aff p50/p90/p99', q(affs.oth, .5), q(affs.oth, .9), q(affs.oth, .99)); } if (process.argv.includes('--hi')) for (const r of LI) console.log(r, 'aff p25/p50/p75/p90', q(affs[r], .25), q(affs[r], .5), q(affs[r], .75), q(affs[r], .9), 'hi', B.hi[r]);
  console.log('runs', RUNS, 'endings reached', B.endList.length - miss.length, '/', B.endList.length, 'pages per play min/avg/max', Math.min(...lens), Math.round(lens.reduce((a, b) => a + b, 0) / lens.length), Math.max(...lens));
  if (miss.length) console.log('MISSING', miss.join(' '));
  const rare = Object.entries(got).sort((a, b) => a[1] - b[1]).slice(0, 6); console.log('rarest', rare.map(x => x.join(':')).join(' '));
}
