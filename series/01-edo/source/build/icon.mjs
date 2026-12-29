// 앱 아이콘 만들기: 게임 그림(ART)으로 주인공 얼굴을 그려 build/apk/res/mipmap/ic_launcher.png (192×192)로 저장
// node build/icon.mjs [배경 이름]   (먼저 node build/build.js 로 dist HTML을 만들어 둔다)
import { b, open, DIST, GAMEJ, ROOT } from '../tests/lib.mjs';
const bg = process.argv[2] || 'sparkle';
const pg = await open(DIST + '/' + GAMEJ.file + '.html', 192, 192);
await pg.evaluate(bg => {
  document.body.innerHTML = `<div id="ic" style="position:fixed;left:0;top:0;width:192px;height:192px;border-radius:40px;overflow:hidden">${ART.panel(192, 192, bg, [['mg', 'h']], 'face')}</div>`;
  document.querySelector('#ic svg').style.cssText = 'width:192px;height:192px;display:block';
  document.body.style.background = 'transparent';
}, bg);
await pg.locator('#ic').screenshot({ path: ROOT + '/build/apk/res/mipmap/ic_launcher.png', omitBackground: true });
console.log('icon written');
await b.close();
