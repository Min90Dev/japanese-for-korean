// 통합 앱 HTML 만들기: node build/build.mjs [hub1|hub2|all] → ../dist/<file>.html
// 편 HTML(games/NN.html, ja-series dist의 복사본)과 build/data/NN.json(extract.mjs 결과)을 한 파일에 넣는다.
// 글 난이도(한자 비율·문장 길이)로 편마다 단계를 정한다: 점수 = 한자비율×100 + (평균 길이 − 10). 4 미만 입문, 8 미만 초급, 그 위 초중급.
import fs from 'fs'; import path from 'path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'hubs.json'), 'utf8'));
const which = process.argv[2] || 'all';
const svgUri = s => { if (!/xmlns=/.test(s)) s = s.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"'); return 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64'); };
const jsStr = s => JSON.stringify(s).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
export function level(t) { const sc = t.kanjiRatio * 100 + (t.avgLen - 10); return { score: +sc.toFixed(2), level: sc < 4 ? 1 : sc < 8 ? 2 : 3 }; }
fs.mkdirSync(path.join(ROOT, '..', 'dist'), { recursive: true });
for (const hub of CFG.hubs) {
  if (which !== 'all' && which !== hub.id) continue;
  const stories = hub.games.map(id => {
    const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'build/data', id + '.json'), 'utf8'));
    const lv = level(d.text);
    const hero = d.hero.match(/<svg[\s\S]*<\/svg>/);
    return { id, title: d.title, sub: d.sub, short: CFG.stories[id].short, th: CFG.stories[id], level: lv.level, score: lv.score, free: hub.free.includes(id),
      pkey: d.pkey, mkey: d.mkey, LI: d.LI, hi: d.hi, ch8: d.ch8, endList: d.endList,
      cast: Object.fromEntries(d.LI.map(R => [R, { name: d.cast[R].name, face: svgUri(d.cast[R].face) }])), hero: hero ? svgUri(hero[0]) : '' };
  });
  const HUB = { id: hub.id, label: hub.label, key: hub.key, stories };
  const games = Object.fromEntries(hub.games.map(id => [id, fs.readFileSync(path.join(ROOT, 'games', id + '.html'), 'utf8')]));
  const data = `window.HUB=${jsStr(HUB)};window.HUB_GAMES={${Object.entries(games).map(([k, v]) => `${JSON.stringify(k)}:${jsStr(v)}`).join(',')}};`;
  const src = f => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8');
  let html = src('hub.html');
  for (const [k, v] of [['%TITLE%', hub.label], ['%DATA%', data], ['%AVATAR%', src('avatar.js')], ['%HUB%', src('hub.js')]]) html = html.split(k).join(v);
  const out = process.argv[3] || path.join(ROOT, '..', 'dist', hub.file + '.html');
  fs.writeFileSync(out, html);
  console.log(hub.id, out, (html.length / 1024).toFixed(0) + 'KB', stories.map(s => `${s.id}:${['', '입문', '초급', '초중급'][s.level]}(${s.score})`).join(' '));
}
