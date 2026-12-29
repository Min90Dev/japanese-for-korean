// 한 파일로 묶기: node build/build.js [out.html]  (기본: ../dist/<game.json의 file>.html)
// 이야기 글을 읽어 데이터로 넣고, 쓰인 일본어 글자만 남긴 Noto Sans JP(SIL OFL)를 HTML 안에 넣는다. 인터넷 없이 동작.
// 글꼴 줄이기에는 python3 fonttools(pyftsubset)와 brotli가 필요하다.
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const { parse } = require('./parse.js');
const GJ = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'game.json'), 'utf8'));
const out = process.argv[2] || path.join(__dirname, '..', '..', 'dist', GJ.file + '.html');
const SRC = path.join(__dirname, '..', 'src');
const story = parse(path.join(SRC, 'story'));
let html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
const must = (a, b) => { if (!html.includes(a)) throw new Error('missing ' + a); html = html.replace(a, () => b); };
const files = ['js/game.js', 'js/i18n.js', 'js/art.js', 'js/book.js', 'js/app.js'];
const opening = JSON.parse(fs.readFileSync(path.join(SRC, 'story', 'opening.json'), 'utf8'));
const srcJs = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8'));
const storyJs = 'window.STORY = ' + JSON.stringify(story) + ';\nwindow.OPENING = ' + JSON.stringify(opening) + ';';
const MKJS = fs.readFileSync(path.join(SRC, 'js/maruko.js'), 'utf8'); // 마루코짱(오프닝 안내 요정): 시리즈 공통, /mnt/project-files/maruko/maruko.js 사본
const js = [MKJS, srcJs[0], srcJs[1], srcJs[2], storyJs, srcJs[3], srcJs[4]].map(s => `<script>\n${s.replace(/<\/script/gi, '<\\/script')}\n</script>`).join('\n');
// 일본어 글자 모으기 (가나·한자·전각 문장부호)
const text = JSON.stringify(story) + JSON.stringify(opening) + srcJs.join('') + html;
const used = new Set([...text].filter(c => /[　-ヿ一-鿿！-～…〜]/.test(c)));
// 글꼴 조각마다 쓰인 글자만 남긴다
const FS = path.join(__dirname, 'fontsrc');
const css = fs.readFileSync(path.join(FS, '400.css'), 'utf8');
const faces = [];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'jafont'));
let fontBytes = 0;
for (const m of css.matchAll(/noto-sans-jp-(\d+)-400-normal\.woff2[\s\S]*?unicode-range:\s*([^;]+);/g)) {
  const idx = m[1], ranges = m[2].split(',').map(r => r.trim().replace(/^U\+/i, '')).map(r => r.split('-').map(x => parseInt(x, 16)));
  const inSlice = [...used].filter(c => { const cp = c.codePointAt(0); return ranges.some(([a, b]) => cp >= a && cp <= (b == null ? a : b)); });
  if (!inSlice.length) continue;
  const o = path.join(tmp, idx + '.woff2');
  cp.execFileSync('pyftsubset', [path.join(FS, `noto-sans-jp-${idx}-400-normal.woff2`), '--text=' + inSlice.join(''), '--flavor=woff2', '--output-file=' + o, '--layout-features=*']);
  const b = fs.readFileSync(o); fontBytes += b.length;
  faces.push(`@font-face{font-family:"Series JP";font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${b.toString('base64')}) format("woff2");unicode-range:${m[2].trim()}}`);
}
fs.rmSync(tmp, { recursive: true, force: true });
must('/*FONT*/', faces.join('\n'));
const UIt = (srcJs[1].match(/title: '([^']+)'/) || [])[1] || 'game';
must('<!--TITLE-->', UIt);
must('<!--HEAD-->', `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:">`);
must('<!--SCRIPTS-->', js);
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, html);
console.log(out, html.length, 'bytes; japanese glyphs', used.size, 'font', fontBytes, 'bytes in', faces.length, 'pieces');
