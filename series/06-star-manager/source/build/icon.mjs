// 앱 아이콘 만들기: node build/icon.mjs → build/apk/res/mipmap/ic_launcher.png (512×512). 헤드리스 크롬 필요 (tests/lib.mjs 와 같은 도구)
// build/name.json 의 icon: { bg, cast:[[인물, 표정]], badge } 를 쓴다.
import fs from 'fs'; import path from 'path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const chromium = (await import(process.env.SPARTICUZ || '/home/user/t/node_modules/@sparticuz/chromium/build/index.js')).default;
const { chromium: pw } = await import('/opt/node-tools/node_modules/playwright/index.mjs');
const N = JSON.parse(fs.readFileSync(ROOT + '/build/name.json', 'utf8'));
const js = ['i18n.js', 'art.js'].map(f => fs.readFileSync(ROOT + '/src/js/' + f, 'utf8')).join('\n');
const b = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const pg = await b.newPage({ viewport: { width: 512, height: 512 } });
await pg.setContent(`<html><body style="margin:0;background:transparent"><div id=i style="width:512px;height:512px;border-radius:96px;overflow:hidden;position:relative"></div><script>${js}</script><script>
const I = ${JSON.stringify(N.icon)};
document.getElementById('i').innerHTML = ART.panel(512, 512, I.bg, I.cast, 'close') + '<div style="position:absolute;right:26px;bottom:20px;font-size:120px">' + I.badge + '</div>';
</script></body></html>`);
await pg.locator('#i').screenshot({ path: ROOT + '/build/apk/res/mipmap/ic_launcher.png', omitBackground: true });
await b.close(); console.log('icon written');
