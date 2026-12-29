// 아이폰(사파리·홈 화면 앱)용 모음집 바깥 코드. 안드로이드 APK에는 들어가지 않음.
(function () {
  var d = document, root = d.documentElement;
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var standalone = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  var native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  root.classList.toggle('ios', ios); root.classList.toggle('standalone', standalone || native);
  // 오프라인: 서비스 워커 (https 또는 내 컴퓨터에서만. 앱스토어용 앱 안에서는 필요 없음)
  if ('serviceWorker' in navigator && !native && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  // 저장이 지워지지 않게 요청 (사파리 홈 화면 앱은 원래 오래 보관)
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}
  // 뒤로 가기(사파리 스와이프·뒤로 버튼): 이야기나 창이 열려 있으면 모음집 페이지를 떠나지 않고 한 단계 뒤로
  var game = d.getElementById('game'), modal = d.getElementById('modal');
  var pushed = false, ignore = false, popping = false;
  function isOpen() { return game.classList.contains('on') || modal.classList.contains('on'); }
  function sync() {
    if (popping) return;
    if (isOpen() && !pushed) { try { history.pushState({ tonghae: 1 }, ''); pushed = true; } catch (e) {} }
    else if (!isOpen() && pushed) { pushed = false; ignore = true; try { history.back(); } catch (e) { ignore = false; } }
  }
  var mo = new MutationObserver(sync);
  mo.observe(game, { attributes: true, attributeFilter: ['class'] }); mo.observe(modal, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('popstate', function () {
    if (ignore) { ignore = false; return; }
    if (!pushed) return;
    pushed = false; popping = true;
    try { if (window.__back) window.__back(); } catch (e) {}
    popping = false;
    setTimeout(sync, 0);
  });
  // 사파리에서 열었을 때 한 번: 홈 화면에 추가 안내
  var HIDE = 'tonghae-web.a2hs.hide';
  function a2hs() {
    if (!ios || standalone || native) return;
    try { if (localStorage.getItem(HIDE)) return; } catch (e) {}
    var b = d.createElement('div'); b.id = 'a2hs';
    b.innerHTML = '<div style="flex:1"><b>홈 화면에 추가하면 앱처럼 써요</b>아래쪽 공유 버튼(네모에 위쪽 화살표) → <b style="display:inline">홈 화면에 추가</b>. 한 번 연 뒤에는 인터넷 없이도 할 수 있어요.</div><button aria-label="닫기">✕</button>';
    b.querySelector('button').onclick = function () { try { localStorage.setItem(HIDE, '1'); } catch (e) {} b.remove(); };
    d.body.appendChild(b);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', a2hs); else a2hs();
})();
