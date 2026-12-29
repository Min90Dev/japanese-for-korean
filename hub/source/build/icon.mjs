// 런처 아이콘: 모음집 색 바탕 + 꾸미기 캐릭터 + 번호. node build/icon.mjs <hub> <out.png>
import fs from 'fs'; import path from 'path';
import { b } from '../tests/lib.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const hub = JSON.parse(fs.readFileSync(path.join(ROOT, 'hubs.json'), 'utf8')).hubs.find(x => x.id === process.argv[2]);
const ava = fs.readFileSync(path.join(ROOT, 'src/avatar.js'), 'utf8');
const pg = await (await b.newContext({ viewport: { width: 192, height: 192 } })).newPage();
await pg.setContent(`<body style="margin:0"><div id="i" style="width:192px;height:192px;border-radius:40px;background:${hub.color};position:relative;overflow:hidden"></div><script>${ava}</script>
<script>const n=${JSON.stringify(hub.id.slice(-1))};document.getElementById('i').innerHTML=AVA.svg({hair:'${hub.id === 'hub1' ? 'bob' : 'ponytail'}',out:'${hub.id === 'hub1' ? 'kimono' : 'conductor'}',eyes:'sparkle',head:'${hub.id === 'hub1' ? 'ribbon' : 'starPin'}',face:'blush'},{cls:'a'}).replace('<svg','<svg style="position:absolute;left:16px;top:22px;width:160px;height:176px"')+'<div style="position:absolute;right:12px;top:10px;width:46px;height:46px;border-radius:50%;background:#fff;color:${hub.color};font:900 32px/46px sans-serif;text-align:center">'+n+'</div>'</script></body>`);
await pg.locator('#i').screenshot({ path: process.argv[3], omitBackground: true });
await b.close();
