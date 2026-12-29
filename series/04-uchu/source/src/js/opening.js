// 오프닝 "영상": conf.js의 CONF.opening 장면을 차례로 보여 주는 애니메이션 (영상 파일 없음, 인터넷 없음).
// 장면 하나: { bg, cast:[[코드,표정],...], mode:'close'|'', fx:'zoom'|'panL'|'panR'|'shake'|'flash', nar:'나레이션', who:'인물 코드', jp:'일본어[よみ]', ko:'자막', t: 밀리초 }
// 마지막에 제목 카드가 나오고 '시작하기'를 누르면 끝난다. 화면을 누르면 다음 장면, '건너뛰기'는 바로 끝.
// 시리즈 공통 엔진.
(function () {
  const $ = id => document.getElementById(id);
  const RUBY = /([\u4e00-\u9fff\u3005\u3006\u30f6]+)\[([\u3040-\u30ff]+)\]/g;
  let timer = null, idx = 0, o = null;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // 대사 장면은 아래 자막 자리를 비우고(lift) 그림을 위쪽에 둔다
  function size(lift) { const W = 600, r = Math.max(0.8, Math.min(2.2, (innerHeight * (lift ? 0.78 : 1)) / Math.max(1, innerWidth))); return [W, Math.round(W * r)]; }
  function show(i) {
    clearTimeout(timer);
    const S = window.CONF.opening, UI = window.UI;
    if (i >= S.length) return titleCard();
    idx = i;
    const sc = S[i], [W, H] = size(!!sc.jp);
    $('opStage').innerHTML = `<div class="opfr fx-${sc.fx || 'zoom'}${sc.jp ? ' lift' : ''}">${window.ART.panel(W, H, sc.bg, sc.cast || [], sc.mode || '')}</div>` + window.MARUKO.html(sc, { ja: o.ja, sub: s => s.replace(/\{N\}/g, o.name()) });
    let tx = '';
    if (sc.nar) tx += `<div class="opnar">${esc(sc.nar.replace(/\{N\}/g, o.name()))}</div>`;
    if (sc.jp) {
      const nm = sc.who === 'me' || sc.who === 'mg' ? o.name() : ((window.ART.C[sc.who] || {}).name || '');
      tx += `<div class="opsub"><span class="who">${esc(nm)}</span><span class="ja">${o.ja(sc.jp)}</span><span class="ko">${esc(sc.ko || '')}</span></div>`;
      o.tts(sc.jp.replace(RUBY, (m, k, r) => r));
    }
    if (sc.mkJp && !sc.jp) o.tts(window.MARUKO.speak(sc.mkJp));
    $('opText').innerHTML = tx;
    $('opProg').style.width = ((i + 1) / (S.length + 1) * 100) + '%';
    timer = setTimeout(() => show(i + 1), sc.t || 3500);
  }
  function titleCard() {
    const UI = window.UI;
    idx = 1e9;
    const sc = window.CONF.openingTitle || { bg: 'sparkle', cast: [] }, [W, H] = size();
    $('opStage').innerHTML = `<div class="opfr fx-flash">${window.ART.panel(W, H, sc.bg, sc.cast || [], '')}</div>`;
    $('opText').innerHTML = `<div class="optitle"><h1>${esc(UI.title)}</h1><p>${esc(UI.sub)}</p><button id="opGo">${esc(UI.opStart)}</button></div>`;
    $('opProg').style.width = '100%';
    $('opGo').onclick = e => { e.stopPropagation(); finish(); };
  }
  function finish() {
    clearTimeout(timer);
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    $('opening').classList.remove('on');
    $('opStage').innerHTML = ''; $('opText').innerHTML = '';
    const d = o && o.done; o = null; if (d) d();
  }
  function play(opts) {
    o = opts;
    $('opSkip').textContent = window.UI.skip;
    $('opSkip').onclick = e => { e.stopPropagation(); finish(); };
    $('opening').onclick = () => { if (idx < 1e9) show(idx + 1); };
    $('opening').classList.add('on');
    show(0);
  }
  window.OPENING = { play, finish, get on() { return !!o; } };
})();
