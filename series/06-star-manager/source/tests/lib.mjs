import fs from 'fs';
// 헤드리스 크롬 공통: 네트워크 요청 기록, 오류 기록, 테스트 전용 한국어 글꼴(앱에는 넣지 않음)
const chromium = (await import(process.env.SPARTICUZ || '/home/user/t/node_modules/@sparticuz/chromium/build/index.js')).default;
import { chromium as pw } from '/opt/node-tools/node_modules/playwright/index.mjs';
import path from 'path';
export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), OUT = ROOT + '/tests/shots';
export const HTML = ROOT + '/../dist/' + JSON.parse(fs.readFileSync(ROOT + '/build/name.json', 'utf8')).file + '.html';
fs.mkdirSync(OUT, { recursive: true });
export const errors = [], net = [];
export const b = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const kr = fs.readFileSync(process.env.KR_FONT || '/home/user/dl/package/files/noto-sans-kr-korean-400-normal.woff2').toString('base64');
export async function open(file, w = 412, h = 860) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push('pageerror ' + e.message));
  pg.on('console', m => { if (m.type() === 'error') errors.push('console ' + m.text()); });
  pg.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) net.push(r.url()); });
  await pg.goto('file://' + file);
  await pg.addStyleTag({ content: `@font-face{font-family:"Noto Sans KR";src:url(data:font/woff;base64,${kr}) format("woff2")}` });
  return pg;
}
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const shot = (pg, n, full) => pg.screenshot({ path: `${OUT}/${n}.png`, fullPage: !!full });
