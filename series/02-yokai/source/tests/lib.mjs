// 헤드리스 크롬 공통: 네트워크 요청 기록, 오류 기록, 테스트 전용 한국어 글꼴(앱에는 넣지 않음)
// 도구 위치는 환경 변수로 바꿀 수 있다: CHROMIUM_PKG(@sparticuz/chromium), PLAYWRIGHT, KR_FONT(테스트 화면용 한국어 글꼴)
import fs from 'fs'; import path from 'path';
const chromium = (await import(process.env.CHROMIUM_PKG || '/home/user/t/node_modules/@sparticuz/chromium/build/index.js')).default;
const { chromium: pw } = await import(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright/index.mjs');
export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), OUT = ROOT + '/tests/shots';
export const GAMEJ = JSON.parse(fs.readFileSync(ROOT + '/game.json', 'utf8'));
export const DIST = path.resolve(ROOT, '..', 'dist');
fs.mkdirSync(OUT, { recursive: true });
export const errors = [], net = [];
export const b = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const KRF = process.env.KR_FONT || '/home/user/t/node_modules/@fontsource/noto-sans-kr/files/noto-sans-kr-korean-400-normal.woff';
const kr = fs.existsSync(KRF) ? fs.readFileSync(KRF).toString('base64') : '';
export async function open(file, w = 412, h = 860) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push('pageerror ' + e.message));
  pg.on('console', m => { if (m.type() === 'error') errors.push('console ' + m.text()); });
  pg.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) net.push(r.url()); });
  await pg.goto('file://' + file);
  if (kr) await pg.addStyleTag({ content: `@font-face{font-family:"Noto Sans KR";src:url(data:font/woff;base64,${kr}) format("woff")}` });
  return pg;
}
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const shot = (pg, n, full) => pg.screenshot({ path: `${OUT}/${n}.png`, fullPage: !!full });
