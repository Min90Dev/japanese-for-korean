// 첫 실행 오프닝: window.OPENING 장면을 SVG 그림 + CSS 움직임 + 자막으로 이어 보여 준다. 동영상 파일 없음, 완전 오프라인.
// 처음 실행할 때 한 번 자동으로 나오고, 처음 화면의 '오프닝 보기'와 읽기 메뉴에서 다시 볼 수 있다. 건너뛰기 버튼, 화면을 누르면 다음 장면.
// 앱(app.js)이 넘겨주는 H: line(s) → {main: 말풍선 HTML, tr: 자막 글}, cap(s) → 설명 글, say(s) → 읽어 줄 글, tts(글), hush(), t(키)
// 안내 요정 마루코짱(maruko.js): H.mk(s) → {mk 표정, mkSay 말, mkPos, mkJp} 또는 null, H.mkName() → 이름표, H.ja → 루비 함수(선택)
(function () {
  const SC = window.OPENING || [], ART = window.ART;
  let el = null, timer = null, idx = 0, fin = null, H = null;
  const h = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // 그림: 배경 + 인물을 가로로 나란히. 화면 비율에 맞춰 세로(휴대폰)·가로(태블릿) 모두 채운다.
  function art(s) {
    const W = 540, ar = (window.innerHeight || 760) / Math.max(1, window.innerWidth || 540);
    const Hh = Math.round(Math.max(300, Math.min(1400, W * ar)));
    const cast = s.cast || [], n = cast.length;
    let g = (ART.BG[s.bg] || ART.BG.hall)(W, Hh);
    const m = n >= 4 ? 0.07 : 0, sc = n ? Math.min(1.5, (W * (1 - 2 * m) / n) / 200, Hh / 560) : 1; // 여럿이면 가장자리가 잘리지 않게 안쪽으로
    cast.forEach(([code, emo], i) => { g += ART.person(code, emo, W * (m + (1 - 2 * m) * (i + 0.5) / n), Hh * 0.7, sc, i >= n / 2 && n > 1); });
    // 다른 화면에 숨어 있는 그림과 그라데이션 이름이 겹치지 않게 바꾼다
    g = g.replace(/id="([^"]+)"/g, 'id="op-$1"').replace(/url\(#([^)]+)\)/g, 'url(#op-$1)');
    return `<svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
  }
  function scene(i) {
    clearTimeout(timer);
    if (!el) return;
    if (i >= SC.length) return stop();
    idx = i;
    const s = SC[i], ms = s.ms || 4000, ln = H.line(s), cap = H.cap(s);
    const pic = `<div class="op-pic fx-${s.fx || 'zoom'}" style="animation-duration:${ms}ms">${art(s)}</div>`;
    const title = s.title ? `<div class="op-title">${h(H.t('title'))}<small>${h(H.t('sub'))}</small></div>` : '';
    const sub = `<div class="op-sub">${ln.main ? `<div class="op-line">${ln.main}</div>${ln.tr ? `<div class="op-tr">${h(ln.tr)}</div>` : ''}` : ''}${cap ? `<div class="op-cap">${h(cap)}</div>` : ''}</div>`;
    const bar = `<div class="op-bar">${SC.map((_, k) => `<i class="${k < i ? 'd' : k === i ? 'c' : ''}"${k === i ? ` style="animation-duration:${ms}ms"` : ''}></i>`).join('')}</div>`;
    let fairy = '';
    if (window.MARUKO && H.mk) { const m = H.mk(s); if (m) { if (H.mkName) window.MARUKO.NAME = H.mkName(); fairy = window.MARUKO.html(m, { ja: H.ja }); } }
    el.querySelector('.op-stage').innerHTML = pic + fairy + title + sub + bar;
    const say = H.say(s);
    if (say) H.tts(say);
    timer = setTimeout(() => scene(i + 1), ms);
  }
  function play(adapter, done) {
    if (!SC.length) { if (done) done(); return; }
    H = adapter; fin = done;
    if (el) el.remove();
    el = document.createElement('div'); el.id = 'opening';
    el.innerHTML = `<div class="op-stage"></div><button class="op-skip">${h(H.t('skip'))}</button><div class="op-hint">${h(H.t('tapNext'))}</div>`;
    document.body.appendChild(el);
    el.querySelector('.op-skip').onclick = e => { e.stopPropagation(); stop(); };
    el.onclick = () => scene(idx + 1);
    scene(0);
  }
  function stop() {
    clearTimeout(timer);
    try { if (H && H.hush) H.hush(); } catch (e) {}
    if (el) { const e = el; el = null; e.classList.add('out'); setTimeout(() => e.remove(), 400); }
    const f = fin; fin = null; if (f) f();
  }
  window.OP = { play, stop, on: () => !!el, scenes: SC };
})();
