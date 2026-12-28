// 헤드리스 크롬 공통: 네트워크 요청 기록, 오류 기록, 테스트 전용 한국어 글꼴(앱에는 넣지 않음)
// 필요: npm i playwright. 크롬 경로는 CHROME 환경 변수로, 테스트용 한국어 글꼴(woff)은 KR_FONT 로 줄 수 있습니다.
import { chromium as pw } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = ROOT + '/tests/shots';
fs.mkdirSync(OUT, { recursive: true });
export const errors = [], net = [];
export const b = await pw.launch({ executablePath: process.env.CHROME || undefined, headless: true });
const kr = process.env.KR_FONT ? fs.readFileSync(process.env.KR_FONT).toString('base64') : '';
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
