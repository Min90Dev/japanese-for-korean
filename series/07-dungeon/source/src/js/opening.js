// 첫 실행 오프닝: config.js의 window.OPENING 장면을 SVG 그림 + CSS 움직임 + 자막으로 이어 보여 준다. 동영상 파일 없음, 오프라인.
// 첫 실행 때 한 번 자동으로 나오고, 처음 화면 '오프닝 보기'와 읽기 메뉴에서 다시 볼 수 있다. 건너뛰기 버튼, 화면을 누르면 다음 장면.
(function () {
  const SC = window.OPENING || [], ART = window.ART, UI = window.UI;
  let el = null, timer = null, idx = 0, fin = null, h = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let H = {};
  // 세로 화면용 그림: 배경 + 인물(가로로 나란히, 화면 아래 1/3 위쪽에 서도록)
  function art(s) {
    const W = 540, Hh = 760, cast = s.cast || [], n = cast.length;
    let g = (ART.BG[s.bg] || ART.BG.hall)(W, Hh);
    const sc = n ? Math.min(1.35, (W / n) / 200) : 1;
    cast.forEach(([code, emo], i) => { g += ART.person(code, emo, W * (i + 0.5) / n, Hh * 0.74, sc, i >= n / 2 && n > 1); });
    return `<svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
  }
  function scene(i) {
    clearTimeout(timer);
    if (!el) return;
    if (i >= SC.length) return stop();
    idx = i;
    const s = SC[i];
    const [jp, ko] = (s.jp || '').split('|');
    const pic = `<div class="op-pic fx-${s.fx || 'zoom'}" style="animation-duration:${s.ms || 4000}ms">${art(s)}</div>`;
    const title = s.title ? `<div class="op-title">${h(s.title)}<small>${h(UI.sub || '')}</small></div>` : '';
    const sub = `<div class="op-sub">${jp ? `<div class="ja op-jp">${H.ja(jp)}</div><div class="op-ko">${h(H.sub(ko || ''))}</div>` : ''}${s.cap ? `<div class="op-cap">${h(H.sub(s.cap))}</div>` : ''}</div>`;
    const bar = `<div class="op-bar">${SC.map((_, k) => `<i class="${k < i ? 'd' : k === i ? 'c' : ''}"${k === i ? ` style="animation-duration:${s.ms || 4000}ms"` : ''}></i>`).join('')}</div>`;
    el.querySelector('.op-stage').innerHTML = pic + title + sub + bar + window.MARUKO.html(s, { ja: H.ja, sub: H.sub });
    if (jp) H.tts(H.speak(jp), true); else if (s.mkJp) H.tts(H.speak(s.mkJp), true);
    timer = setTimeout(() => scene(i + 1), s.ms || 4000);
  }
  function play(meta, sub, ja, speak, tts, done) {
    if (!SC.length) { done && done(); return; }
    H = { sub, ja, speak, tts }; fin = done;
    if (el) el.remove();
    el = document.createElement('div'); el.id = 'opening';
    el.innerHTML = `<div class="op-stage"></div><button class="op-skip">${h(UI.skip || 'Skip')}</button><div class="op-hint">${h(UI.tapNext || '')}</div>`;
    document.body.appendChild(el);
    el.querySelector('.op-skip').onclick = e => { e.stopPropagation(); stop(); };
    el.onclick = () => scene(idx + 1);
    scene(0);
  }
  function stop() {
    clearTimeout(timer);
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    if (el) { const e = el; el = null; e.classList.add('out'); setTimeout(() => e.remove(), 400); }
    const f = fin; fin = null; if (f) f();
  }
  window.OP = { play, stop, on: () => !!el, scenes: SC };
})();
