// 아이폰용 홈 화면 웹 앱(PWA) 만들기: node build/web.mjs → ../dist/web/{index.html, hub1/, hub2/}
// 안드로이드 APK와 같은 모음집 HTML(build.mjs 결과)에 아이폰용 머리말·CSS·서비스 워커·읽어주기 다리만 더한다.
// 모음집 저장 키(ssumtong-hub1/2.v1)와 각 편 저장 키는 그대로. APK는 바뀌지 않는다.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { execFileSync } from 'child_process'; import os from 'os';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'hubs.json'), 'utf8'));
const OUT = path.join(ROOT, '..', 'dist', 'web');
const W = f => fs.readFileSync(path.join(ROOT, 'src/web', f), 'utf8');
const jsStr = s => JSON.stringify(s).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
const must = (html, find, what) => { if (!html.includes(find)) throw new Error('찾지 못함: ' + what); };
const gameJs = W('web-game.js');
if (gameJs.includes('$')) throw new Error('web-game.js에 달러 기호가 있으면 안 됨 (String.replace 바꿀 문자열)');
fs.mkdirSync(OUT, { recursive: true });
const { b } = await import('../tests/lib.mjs');
const ava = fs.readFileSync(path.join(ROOT, 'src/avatar.js'), 'utf8');
// 아이콘: 사각형 꽉 채움(아이폰이 모서리를 깎음). maskable은 가운데 80% 안에 그림
async function icon(hub, size, file, mask) {
  const pg = await (await b.newContext({ viewport: { width: 192, height: 192 }, deviceScaleFactor: size / 192 })).newPage();
  const sc = mask ? 0.78 : 1;
  await pg.setContent(`<body style="margin:0"><div id="i" style="width:192px;height:192px;background:${hub.color};position:relative;overflow:hidden"><div id="c" style="position:absolute;inset:0;transform:scale(${sc});transform-origin:50% 50%"></div></div><script>${ava}</script>
<script>const n=${JSON.stringify(hub.id.slice(-1))};document.getElementById('c').innerHTML=AVA.svg({hair:'${hub.id === 'hub1' ? 'bob' : 'ponytail'}',out:'${hub.id === 'hub1' ? 'kimono' : 'conductor'}',eyes:'sparkle',head:'${hub.id === 'hub1' ? 'ribbon' : 'starPin'}',face:'blush'},{cls:'a'}).replace('<svg','<svg style="position:absolute;left:16px;top:22px;width:160px;height:176px"')+'<div style="position:absolute;right:12px;top:10px;width:46px;height:46px;border-radius:50%;background:#fff;color:${hub.color};font:900 32px/46px sans-serif;text-align:center">'+n+'</div>'</script></body>`);
  await pg.locator('#i').screenshot({ path: file });
  await pg.close();
}
const made = [];
for (const hub of CFG.hubs) {
  const dir = path.join(OUT, hub.id); fs.mkdirSync(dir, { recursive: true });
  const tmp = path.join(os.tmpdir(), `web-${hub.id}.html`);
  execFileSync('node', [path.join(ROOT, 'build/build.mjs'), hub.id, tmp]);
  let html = fs.readFileSync(tmp, 'utf8');
  // 1) CSP: 같은 폴더의 아이콘·매니페스트·서비스 워커 허용
  const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/);
  if (!csp) throw new Error('CSP 없음');
  html = html.replace(csp[0], csp[0].replace(csp[1], csp[1].replace('img-src data: blob:', "img-src data: blob: 'self'") + "; manifest-src 'self'; worker-src 'self'"));
  // 2) 머리말
  const short = hub.appLabel;
  const head = `\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="default">\n<meta name="apple-mobile-web-app-title" content="${short}">\n<meta name="theme-color" content="${hub.color}">\n<meta name="format-detection" content="telephone=no">\n<script>window.WEB_GAME_INJECT=${jsStr('<script>' + gameJs + '</script>')};</script>\n<style>${W('web.css')}</style>\n`;
  must(html, '</head>', 'head 끝'); html = html.replace('</head>', head + '</head>');
  // 3) 각 편에 읽어주기 다리 넣기 (모음집이 편 HTML 머리에 넣는 줄에 덧붙임)
  const inj = "const inject = `<style>#sQuit{display:none!important}</style>`;";
  must(html, inj, '편에 넣는 줄'); html = html.replace(inj, "const inject = `<style>#sQuit{display:none!important}</style>` + (window.WEB_GAME_INJECT || '');");
  // 4) 바깥 코드
  const lastBody = html.lastIndexOf('</body>'); if (lastBody < 0) throw new Error('body 끝 없음');
  html = html.slice(0, lastBody) + `<script>${W('web-parent.js')}</script>\n` + html.slice(lastBody);
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  await icon(hub, 180, path.join(dir, 'icon-180.png'));
  await icon(hub, 192, path.join(dir, 'icon-192.png'));
  await icon(hub, 512, path.join(dir, 'icon-512.png'));
  await icon(hub, 512, path.join(dir, 'icon-maskable-512.png'), true);
  await icon(hub, 1024, path.join(dir, 'icon-1024.png'));
  const manifest = { name: hub.label, short_name: short, lang: 'ko', id: './', start_url: './', scope: './', display: 'standalone', orientation: 'any',
    background_color: '#fff8ef', theme_color: hub.color,
    icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] };
  fs.writeFileSync(path.join(dir, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2) + '\n');
  const files = ['index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
  const h = crypto.createHash('sha256'); files.forEach(f => h.update(fs.readFileSync(path.join(dir, f)))); const ver = h.digest('hex').slice(0, 10);
  const prefix = `tonghae-${hub.id}-web-`;
  fs.writeFileSync(path.join(dir, 'sw.js'), `// 오프라인용 서비스 워커 (${hub.appLabel}). 이 폴더 파일만 저장하고, 다른 캐시는 건드리지 않습니다.
const PREFIX = '${prefix}';
const CACHE = PREFIX + '${ver}';
const FILES = ['./', ${files.map(f => `'./${f}'`).join(', ')}];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') { e.respondWith(caches.open(CACHE).then(c => c.match('./')).then(r => r || fetch(e.request))); return; }
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
`);
  made.push({ hub, ver, kb: (html.length / 1024).toFixed(0) });
  console.log(hub.id, dir, made.at(-1).kb + 'KB', 'cache', prefix + ver);
}
// 첫 화면: 두 모음집 고르기 + 설치 안내
const card = ({ hub }) => `<a class="c" href="${hub.id}/"><img src="${hub.id}/icon-192.png" alt=""><span><b>${hub.label}</b><small>${hub.games.map(id => CFG.stories[id].short).join(' · ')}</small></span></a>`;
fs.writeFileSync(path.join(OUT, 'index.html'), `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self'">
<title>말은 몰라도 통해! 모음집 (아이폰·웹)</title>
<style>body{margin:0;font-family:system-ui,sans-serif;background:#fff8ef;color:#3a2e2a;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) 24px max(16px,env(safe-area-inset-left));line-height:1.55;-webkit-text-size-adjust:100%}
main{max-width:560px;margin:0 auto}h1{font-size:21px;margin:8px 0}.c{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid #f0dfd0;border-radius:16px;padding:12px;margin:10px 0;color:inherit;text-decoration:none}
.c img{width:64px;height:64px;border-radius:14px}.c b{display:block;font-size:16px}.c small{color:#8a7a70}ol{padding-left:20px}.n{font-size:13px;color:#8a7a70}</style></head>
<body><main><h1>말은 몰라도 통해! 모음집</h1><p>일본어 연애 만화 게임 다섯 편씩 묶은 시제품이에요. 상점은 시험용이라 실제 결제는 없어요.</p>
${made.map(card).join('\n')}
<h2 style="font-size:17px">아이폰에 앱처럼 설치하기</h2><ol><li>위 모음집을 <b>사파리</b>로 열어요.</li><li>아래쪽 <b>공유</b> 버튼(네모에 위쪽 화살표)을 눌러요.</li><li><b>홈 화면에 추가</b> → <b>추가</b>.</li><li>홈 화면 아이콘으로 한 번 열면, 그다음부터는 인터넷 없이도 돼요.</li></ol>
<p class="n">홈 화면 앱의 진행 기록은 사파리 탭과 따로 저장돼요. 일본어 읽어주기는 아이폰의 일본어 목소리를 써요. 소리가 안 나면 무음 모드와 볼륨을 확인해 주세요. 안드로이드는 APK를 쓰면 돼요.</p></main></body></html>
`);
await b.close();
