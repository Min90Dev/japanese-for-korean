// 이야기 글(src/story/*.txt)을 읽어 데이터로 바꾼다. node build/parse.js 로 돌리면 요약을 찍는다.
// 문법 (한 줄에 하나):
//   # 주석
//   == 키 | 1장 | 장 제목                     장 시작
//   === 무리 이름                             결말 무리 시작
//   @쪽ID bg=배경 cast=A:o,K:n [n=다음쪽]      새 쪽
//   n 나레이션 {opt}                           나레이션(한국어)
//   me:o 생각 {opt}                            주인공(한국어). 'jp|뜻' 이면 주인공이 일본어로 말함
//   *A:c 日本語[にほんご]|뜻 {opt}             인물 대사. 앞의 * = 뜻 맞추기 문제 칸
//   x ピカッ|번쩍                              효과음
//   ? 오답1 | 오답2                            뜻 맞추기 오답
//   w 光[ひかり]=빛 / 星[ほし]=별              오늘의 단어
//   r 한국어 대답 [> 일본어로 하는 말] | 효과 | 반응(인물:키) | 갈 쪽
//   !s 光[ひかり]=빛 | 闇[やみ] / 水[みず] / 花[はな] [| 주문 설명]   마법 주문 (실패 쪽 = 쪽ID+f)
//   !b 状況[じょうきょう]|상황 => 命令[めいれい]=명령 | 오답1 / 오답2 / 오답3   전투 한 판 (한 쪽에 2~3줄, 실패 쪽 = 쪽ID+f)
//   !w 願い[ねがい]|소원 => 傘[かさ]=우산 ☂ | 花[はな] 🌸 / 魚[さかな] 🐟 / 鈴[すず] 🔔   소원 들어주기 (실패 쪽 = 쪽ID+f)
//   t 결말 제목 / h 결말 힌트
const fs = require('fs'), path = require('path');
function parseFile(txt, file, out) {
  const lines = txt.split('\n');
  let page = null;
  const err = (i, m) => { throw new Error(`${file}:${i + 1}: ${m}`); };
  lines.forEach((raw, i) => {
    const line = raw.replace(/\s+$/, '');
    if (!line.trim() || line.trim().startsWith('#')) return;
    let m;
    if ((m = line.match(/^===\s*(.+)$/))) { out.cur = { group: m[1].trim(), ends: [] }; out.endGroups.push(out.cur); page = null; return; }
    if ((m = line.match(/^==\s*(.+)$/))) {
      const [key, num, name] = m[1].split('|').map(s => s.trim());
      if (!name) err(i, 'chapter needs key | num | name');
      out.cur = { key, num, name, pages: [] }; out.chapters.push(out.cur); page = null; return;
    }
    if ((m = line.match(/^@(\S+)(.*)$/))) {
      if (!out.cur) err(i, 'page outside chapter');
      page = { id: m[1], p: [] };
      let lastK = null;
      m[2].trim().split(/\s+/).filter(Boolean).forEach(kv => { const [k, v] = kv.split('='); if (v == null) { if (lastK !== 'cast') err(i, 'bad attr ' + kv); page.cast += ' ' + kv; return; } lastK = k; page[k] = k === 'cast' ? v.replace(/,/g, ' ') : v; });
      if (out.cur.ends) { page.end = 1; out.cur.ends.push(page); } else out.cur.pages.push(page);
      return;
    }
    if (!page) err(i, 'line outside page: ' + line);
    let opt = '';
    let body = line.replace(/\s*\{((?:bg=|cast=|wide|close)[^}]*)\}\s*$/, (a, o) => { opt = o.trim(); return ''; });
    if ((m = body.match(/^t\s+(.+)$/))) { page.title = m[1].trim(); return; }
    if ((m = body.match(/^h\s+(.+)$/))) { page.hint = m[1].trim(); return; }
    if ((m = body.match(/^\?\s+(.+)$/))) { page.wrong = m[1].split('|').map(s => s.trim()); return; }
    if ((m = body.match(/^w\s+(.+)$/))) {
      page.w = m[1].split(' / ').map(s => { const k = s.indexOf('='); if (k < 0) err(i, 'word needs jp=ko: ' + s); return [s.slice(0, k).trim(), s.slice(k + 1).trim()]; });
      return;
    }
    if ((m = body.match(/^r\s+(.+)$/))) {
      const parts = m[1].split('|').map(s => s.trim());
      let [txt, fx = '', react = '', go = ''] = parts;
      let said = '';
      const k = txt.indexOf(' > '); if (k >= 0) { said = txt.slice(k + 3).trim(); txt = txt.slice(0, k).trim(); }
      (page.r = page.r || []).push([txt, said, fx, react, go]);
      return;
    }
    if ((m = body.match(/^!([bw])\s+(.+)$/))) {
      const kind = m[1], k0 = m[2].indexOf(' => '); if (k0 < 0) err(i, '!' + kind + ' needs "상황 => 정답"');
      const [sjp, sko] = m[2].slice(0, k0).split('|').map(x => (x || '').trim()); if (!sko) err(i, '!' + kind + ' situation needs jp|ko');
      const parts = m[2].slice(k0 + 4).split('|').map(x => x.trim());
      const opt = x => { const mm = x.match(/^(.*?)(?:\s+(\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*))?$/u); return [mm[1].trim(), mm[2] || '']; };
      const k = parts[0].indexOf('='); if (k < 0) err(i, 'answer needs jp=ko');
      const [ko, ico] = opt(parts[0].slice(k + 1));
      const round = { jp: sjp, ko: sko, a: parts[0].slice(0, k).trim(), ako: ko, ico, opts: (parts[1] || '').split(' / ').map(x => opt(x.trim())).filter(o => o[0]) };
      if (kind === 'w') { if (page.s) err(i, 'one !w per page'); page.s = { kind: 'w', a: round.a, ko: round.ako, ico: round.ico, opts: round.opts.map(o => o[0]), icos: round.opts.map(o => o[1]), req: [sjp, sko] }; }
      else { page.s = page.s || { kind: 'b', rounds: [] }; if (page.s.kind !== 'b') err(i, 'mixed'); page.s.rounds.push({ jp: sjp, ko: sko, a: round.a, ako: round.ako, opts: round.opts.map(o => o[0]) }); }
      return;
    }
    if ((m = body.match(/^!s\s+(.+)$/))) {
      const parts = m[1].split('|').map(s => s.trim());
      const k = parts[0].indexOf('='); if (k < 0) err(i, 'spell needs jp=ko');
      page.s = { a: parts[0].slice(0, k).trim(), ko: parts[0].slice(k + 1).trim(), opts: (parts[1] || '').split(' / ').map(s => s.trim()).filter(Boolean), prompt: parts[2] || '' };
      return;
    }
    if ((m = body.match(/^(\*?)([a-zA-Z]+(?::[a-z]+)?)\s+(.+)$/))) {
      const quiz = !!m[1], who = m[2], text = m[3];
      const code = who.split(':')[0];
      const pn = { w: who };
      if (code === 'n') pn.ko = text.trim();
      else if (text.includes('|')) { const [jp, ko] = text.split('|'); pn.jp = jp.trim(); pn.ko = (ko || '').trim(); }
      else if (code === 'me' || code === 'mg') pn.ko = text.trim();
      else err(i, 'speech needs jp|ko: ' + line);
      if (opt) pn.o = opt;
      if (quiz) { if (!pn.jp) err(i, 'quiz panel needs jp'); page.q = [page.p.length, pn.ko]; }
      page.p.push(pn);
      return;
    }
    err(i, 'cannot read: ' + line);
  });
}
function parse(dir) {
  const order = JSON.parse(fs.readFileSync(path.join(dir, 'order.json'), 'utf8'));
  const out = { chapters: [], endGroups: [], cur: null };
  for (const f of order) parseFile(fs.readFileSync(path.join(dir, f + '.txt'), 'utf8'), f + '.txt', out);
  for (const ch of out.chapters) for (const p of ch.pages) if (p.q) { if (!p.wrong || p.wrong.length !== 2) throw new Error(p.id + ': quiz needs 2 wrong answers'); p.q.push(...p.wrong); delete p.wrong; }
  delete out.cur;
  return out;
}
module.exports={parse,parseFile};
if (require.main === module) {
  const d = parse(path.join(__dirname, '..', 'src', 'story'));
  const pages = d.chapters.reduce((a, c) => a + c.pages.length, 0), ends = d.endGroups.reduce((a, g) => a + g.ends.length, 0);
  console.log('chapters', d.chapters.length, 'story pages', pages, 'endings', ends);
}
