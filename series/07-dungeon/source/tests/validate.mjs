// 이야기 데이터 검사 + 무작위 플레이로 결말 도달 확인
// node tests/validate.mjs [runs] [--hi]     전체 검사 (--hi: 루트별 호감 분포를 찍어 문턱값 정하기)
// node tests/validate.mjs --file routeH     파일 하나만 쪽 단위로 검사 (다른 파일이 아직 없을 때)
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const { parse, parseFile } = require(path.join(root, 'build/parse.js'));
const fileMode = process.argv.indexOf('--file');
const ctx = { window: {}, console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'src/js/config.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'src/js/art.js'), 'utf8'), ctx);
const CFG = ctx.window.CFG, ART = ctx.window.ART, RE = ctx.window.REACT, LI = CFG.LI, L = LI.join('');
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
const BGS = new Set(Object.keys(ART.BG || {}));
const fxRe = new RegExp(`^([${L}]-?\\d+|(${CFG.flags.join('|')})-?\\d+|br:[AB]|fin:[klr]|route:([${L}]|auto)|mg)$`);
let story = 0, ends = 0, panels = 0, quiz = 0, chal = 0; const words = new Set();
function checkPage(id, p, B) {
  p.p.forEach((pn, i) => {
    const c = pn.w.split(':')[0];
    if (!codeOk(c)) issues.push(`${id} panel ${i} unknown who ${pn.w}`);
    if (pn.jp != null) checkJp(id, pn.jp, 'panel ' + i);
    if (!pn.ko) issues.push(`${id} panel ${i} no korean`);
    if (pn.o) pn.o.split(';').forEach(o => { o = o.trim(); if (o.startsWith('cast=')) o.slice(5).split(',').forEach(cc => { if (!codeOk(cc.split(':')[0])) issues.push(`${id} opt cast ${cc}`); }); if (o.startsWith('bg=') && BGS.size && !BGS.has(o.slice(3))) issues.push(`${id} opt bg ${o}`); });
  });
  if (BGS.size && !BGS.has(p.bg)) issues.push(`${id} unknown bg ${p.bg}`);
  (p.cast || '').split(/\s+/).filter(Boolean).forEach(cc => { if (!codeOk(cc.split(':')[0])) issues.push(`${id} cast ${cc}`); });
  if (p.end) { ends++; if (!p.title) issues.push(id + ' end missing title'); if (B && !p.hint) issues.push(id + ' end missing hint'); if (p.p.length < 3 || p.p.length > 6) issues.push(id + ' end panels ' + p.p.length); return; }
  story++; panels += p.p.length;
  if (p.p.length < 4 || p.p.length > 6) issues.push(`${id} panels ${p.p.length}`);
  if (!p.q) issues.push(id + ' no quiz (*인물 대사 줄 없음)'); else {
    quiz++;
    const opts = p.q.length === 2 ? [p.q[1], ...(p.wrong || [])] : p.q.slice(1);
    if (opts.length !== 3) issues.push(id + ' quiz options (? 줄에 오답 2개)');
    if (new Set(opts).size !== opts.length) issues.push(id + ' quiz duplicate options');
  }
  if (!p.w || !p.w.length) issues.push(id + ' no words');
  (p.w || []).forEach(w => { checkJp(id, w[0], 'word'); words.add(w[0]); if (!w[1]) issues.push(id + ' word no meaning'); });
  if (p.s) {
    chal++;
    if (p.r) issues.push(id + ' challenge page has replies');
    if (p.s.kind === 'b') {
      if (p.s.rounds.length < 2 || p.s.rounds.length > 3) issues.push(id + ' battle needs 2-3 rounds');
      p.s.rounds.forEach((r, k) => { checkJp(id, r.jp, 'battle sit ' + k); checkJp(id, r.a, 'battle ans ' + k); r.opts.forEach(o => checkJp(id, o, 'battle opt')); if (r.opts.length !== 3) issues.push(`${id} battle round ${k} needs 3 wrong`); if (r.opts.includes(r.a)) issues.push(`${id} battle answer in wrong`); if (!r.ako) issues.push(`${id} battle no ko`); });
    } else {
      checkJp(id, p.s.a, 'answer'); p.s.opts.forEach(o => checkJp(id, o, 'opt'));
      if (p.s.opts.length !== 3) issues.push(id + ' challenge needs 3 wrong options');
      if (p.s.opts.includes(p.s.a)) issues.push(id + ' answer in wrong options');
      if (p.s.kind === 'w') { checkJp(id, p.s.req[0], 'wish req'); if (!p.s.ico || p.s.icos.some(x => !x)) issues.push(id + ' wish option missing emoji'); }
    }
    if (B && (!B.pages[p.s.ok] || !B.pages[p.s.ng])) issues.push(id + ' challenge links (실패 쪽 ' + id + 'f 필요)');
  } else if (!p.r || p.r.length < 2) issues.push(id + ' replies'); else p.r.forEach((r, i) => {
    if (r[1]) checkJp(id, r[1], 'reply ' + i);
    if (r[3]) { const [w, k] = r[3].split(':'); if (!codeOk(w) || !RE[k]) issues.push(`${id} reply ${i} react ${r[3]}`); }
    if (B && r[4] && !['ROUTE', 'END'].includes(r[4]) && !B.pages[r[4]]) issues.push(`${id} reply go ${r[4]} missing`);
    (r[2] || '').split(/\s+/).filter(Boolean).forEach(tok => { if (!fxRe.test(tok)) issues.push(`${id} reply ${i} fx ${tok}`); });
  });
  if (B && p.n && !B.pages[p.n]) issues.push(`${id} n ${p.n} missing`);
  if (B && !B.seq[id] && !(p.r || []).every(r => r[4])) issues.push(`${id} dead end`);
}
if (fileMode > 0) {
  const f = process.argv[fileMode + 1].replace(/\.txt$/, '');
  const out = { chapters: [], endGroups: [], cur: null };
  parseFile(fs.readFileSync(path.join(root, 'src/story', f + '.txt'), 'utf8'), f + '.txt', out);
  const all = [...out.chapters.flatMap(c => c.pages), ...out.endGroups.flatMap(g => g.ends)];
  const ids = new Set(all.map(p => p.id));
  for (const p of all) { checkPage(p.id, p, null); if (p.s && !ids.has(p.id + 'f')) issues.push(p.id + ' fail page ' + p.id + 'f missing'); }
  console.log({ file: f, story, ends, panels, quiz, challenges: chal, words: words.size, chapters: out.chapters.map(c => c.key + ':' + c.pages.length).join(' ') });
  console.log(issues.length ? issues.join('\n') : 'no issues');
  process.exit(issues.length ? 1 : 0);
}
const STORY = parse(path.join(root, 'src/story'));
ctx.window.STORY = STORY;
vm.runInContext(fs.readFileSync(path.join(root, 'src/js/book.js'), 'utf8'), ctx);
const B = ctx.window.BOOK;
for (const [id, p] of Object.entries(B.pages)) checkPage(id, p, B);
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
if (Object.keys(B.routeStart).length !== LI.length) issues.push('route starts: ' + Object.keys(B.routeStart).join(''));
// 마루코짱(오프닝 안내 요정, src/js/maruko.js) 장면 검사 + 오프닝 길이
{ let mk = 0, opT = 0; (ctx.window.OPENING || []).forEach((sc, i) => { opT += (sc.ms || 4000); if (!sc.mk) return; mk++; if (!/^[hnow]$/.test(sc.mk)) issues.push(`opening ${i} maruko emo ${sc.mk}`); if (!sc.mkSay) issues.push(`opening ${i} maruko no text`); if (sc.mkJp) checkJp('opening ' + i, sc.mkJp, 'maruko'); });
  if (!mk) issues.push('opening has no maruko scene'); if (opT > 45500) issues.push('opening longer than 45s: ' + opT); console.log({ marukoScenes: mk, openingMs: opT }); }
console.log({ story, ends, total: story + ends, panels, quiz, challenges: chal, words: words.size, chapters: B.chOrder.length });
console.log(issues.length ? issues.join('\n') : 'no issues');

// ===== 무작위 플레이 =====
const RUNS = +process.argv[2] || 0;
if (RUNS && B.endList.length) {
  const hashStr = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const rnd = (seed, salt) => { let x = (seed ^ hashStr(salt)) >>> 0; x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; };
  const got = {}, affs = Object.fromEntries(LI.map(k => [k, []])), lens = [];
  const affRe = new RegExp(`^([${L}])(-?\\d+)$`), flRe = new RegExp(`^(${CFG.flags.join('|')})(-?\\d+)$`);
  for (let k = 0; k < RUNS; k++) {
    const st = { aff: Object.fromEntries(LI.map(x => [x, 0])), fl: Object.fromEntries(CFG.flags.map(x => [x, 0])), sp: { ok: 0, ng: 0 }, ok: 0, tot: 0, route: null, br: null, fin: null, seed: (Math.random() * 1e9) >>> 0 };
    const skill = Math.random(), magic = Math.random(), bias = LI[k % LI.length], focus = Math.random(), flagBias = CFG.flags[k % CFG.flags.length];
    let id = B.start, guard = 0, n = 0;
    while (guard++ < 500) {
      const p = B.pages[id]; n++;
      if (p.end) { got[id] = (got[id] || 0) + 1; break; }
      if (p.q) { st.tot++; if (Math.random() < skill) st.ok++; }
      let to;
      if (p.s) {
        let win;
        if (p.s.kind === 'b') { let w = 0; p.s.rounds.forEach(() => { const ok = Math.random() < magic; st.sp[ok ? 'ok' : 'ng']++; w += ok; }); win = w * 2 > p.s.rounds.length; }
        else { win = Math.random() < magic; st.sp[win ? 'ok' : 'ng']++; }
        to = win ? p.s.ok : p.s.ng;
      } else {
        const score = r => (+((r[2].match(new RegExp(bias + '(\\d+)')) || [0, 0])[1])) + (r[2].includes('route:' + bias) ? 9 : 0) + (focus < 0.3 && r[2].includes(flagBias) ? 2 : 0);
        const prefer = p.r.map((r, i) => [i, score(r)]).sort((a, b) => b[1] - a[1]);
        const j = Math.random() < focus ? prefer[0][0] : Math.floor(Math.random() * p.r.length);
        const r = p.r[j];
        r[2].split(/\s+/).filter(Boolean).forEach(tok => { let m;
          if ((m = tok.match(affRe))) st.aff[m[1]] += +m[2];
          else if ((m = tok.match(flRe))) st.fl[m[1]] += +m[2];
          else if ((m = tok.match(/^br:([AB])$/))) st.br = m[1];
          else if ((m = tok.match(/^fin:([klr])$/))) st.fin = m[1];
          else if ((m = tok.match(/^route:(\w+)$/))) st.route = m[1]; });
        to = r[4] || B.seq[id];
      }
      if (to === 'ROUTE') { let r = st.route; if (!r || r === 'auto') { r = LI.slice().sort((a, b) => st.aff[b] - st.aff[a] || rnd(st.seed, a) - rnd(st.seed, b))[0]; st.route = r; } to = B.routeStart[r]; }
      if (to === 'END') { affs[st.route].push(st.aff[st.route]); (affs.oth = affs.oth || []).push(Math.min(...LI.filter(x => x !== st.route).map(x => st.aff[x]))); for (const f of CFG.flags) (affs['f_' + f] = affs['f_' + f] || []).push(st.fl[f]); to = B.resolve(st, salt => rnd(st.seed, salt)); }
      if (!B.pages[to]) { issues.push('sim broken at ' + id + ' -> ' + to); console.log('sim broken at ' + id + ' -> ' + to); break; }
      id = to;
    }
    lens.push(n);
  }
  const miss = B.endList.filter(e => !got[e]);
  const q = (a, f) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length * f)]; };
  if (process.argv.includes('--hi')) {
    console.log('min other aff p50/p90/p99', q(affs.oth, .5), q(affs.oth, .9), q(affs.oth, .99));
    for (const f of CFG.flags) console.log('flag', f, 'p50/p90/p99', q(affs['f_' + f], .5), q(affs['f_' + f], .9), q(affs['f_' + f], .99));
    for (const r of LI) console.log(r, 'aff p25/p50/p75/p90', q(affs[r], .25), q(affs[r], .5), q(affs[r], .75), q(affs[r], .9), 'hi', B.hi[r]);
  }
  console.log('runs', RUNS, 'endings reached', B.endList.length - miss.length, '/', B.endList.length, 'pages per play min/avg/max', Math.min(...lens), Math.round(lens.reduce((a, b) => a + b, 0) / lens.length), Math.max(...lens));
  if (miss.length) console.log('MISSING', miss.join(' '));
  const rare = Object.entries(got).sort((a, b) => a[1] - b[1]).slice(0, 6); console.log('rarest', rare.map(x => x.join(':')).join(' '));
}
