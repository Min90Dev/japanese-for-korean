// 앱스토어용 아이폰 앱 준비: node scripts/prepare.mjs <hub1|hub2>
// ../web/<hub>/ (아이폰용 웹 앱)을 www/로 복사하고 capacitor.config.json을 만든다. 그다음 npx cap add ios / npx cap sync ios.
import fs from 'fs'; import path from 'path';
const HERE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const id = process.argv[2]; if (!['hub1', 'hub2'].includes(id)) { console.error('hub1 또는 hub2'); process.exit(1); }
const CFG = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'source', 'hubs.json'), 'utf8'));
const hub = CFG.hubs.find(h => h.id === id);
const src = path.join(HERE, '..', 'web', id), www = path.join(HERE, 'www');
fs.rmSync(www, { recursive: true, force: true }); fs.mkdirSync(www, { recursive: true });
for (const f of fs.readdirSync(src)) if (f !== 'icon-1024.png') fs.copyFileSync(path.join(src, f), path.join(www, f));
const config = { appId: hub.pkg, appName: hub.appLabel, webDir: 'www', backgroundColor: '#fff8ef', ios: { contentInset: 'never', scheme: 'App' } };
fs.writeFileSync(path.join(HERE, 'capacitor.config.json'), JSON.stringify(config, null, 2) + '\n');
const ver = { marketing: String(hub.versionName).split('-')[0], build: String(hub.versionCode), icon: path.join(src, 'icon-1024.png') };
fs.writeFileSync(path.join(HERE, 'hub-version.json'), JSON.stringify(ver, null, 2) + '\n');
console.log(id, hub.pkg, hub.appLabel, ver);
