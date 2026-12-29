// 앱 아이콘 만들기: 게임 그림(ART)으로 192px 아이콘을 그려 build/apk/res/mipmap/ic_launcher.png 에 저장.
// node tests/icon.mjs <html 파일 이름>   (아이콘 장면은 conf.js의 CONF.icon: {bg, code, emo})
import { open, b, DIST, ROOT } from './lib.mjs';
const pg = await open(DIST + '/' + process.argv[2], 192, 192);
await pg.evaluate(() => { window.OPENING.finish(); const ic = CONF.icon || { bg: 'sparkle', code: 'mg', emo: 'h' };
  document.body.innerHTML = `<div id="ic" style="position:fixed;left:0;top:0;width:192px;height:192px;border-radius:40px;overflow:hidden">${ART.panel(192, 192, ic.bg, [[ic.code, ic.emo]], 'face')}</div>`;
  document.querySelector('#ic svg').style.cssText = 'width:192px;height:192px;display:block'; });
await pg.locator('#ic').screenshot({ path: ROOT + '/build/apk/res/mipmap/ic_launcher.png', omitBackground: true });
console.log('icon written'); await b.close();
