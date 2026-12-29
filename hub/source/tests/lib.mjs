// 헤드리스 크롬 공통 (이 작업 환경 경로. 다른 곳에서는 CHROMIUM_JS / PLAYWRIGHT / KR_FONT 환경 변수로 바꾼다)
import fs from 'fs';
const env = process.env;
const chromium = (await import(env.CHROMIUM_JS || '/home/user/t/node_modules/@sparticuz/chromium/build/index.js')).default;
const { chromium: pw } = await import(env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright/index.mjs');
export const errors = [], net = [];
export const b = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const KR = env.KR_FONT || '/home/user/t/node_modules/@fontsource/noto-sans-kr/files/noto-sans-kr-korean-400-normal.woff2';
const kr = fs.existsSync(KR) ? fs.readFileSync(KR).toString('base64') : null;
export async function open(file, w = 412, h = 860, init) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true });
  if (init) await ctx.addInitScript(init);
  if (kr) await ctx.addInitScript(k => { const add = () => { const s = document.createElement('style'); s.textContent = `@font-face{font-family:"Noto Sans KR";src:url(data:font/woff2;base64,${k}) format("woff2")} body{font-family:"Noto Sans KR",sans-serif}`; (document.head || document.documentElement).appendChild(s); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add(); }, kr);
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push('pageerror ' + e.message));
  pg.on('console', m => { if (m.type() === 'error') errors.push('console ' + m.text()); });
  pg.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('about:')) net.push(u); });
  await pg.goto('file://' + file);
  return pg;
}
export const sleep = ms => new Promise(r => setTimeout(r, ms));
