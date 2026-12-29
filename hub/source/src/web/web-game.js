// 각 편(iframe) 안에 넣는 아이폰용 읽어주기 다리. 편 엔진은 window.Android가 있으면 그것을 먼저 쓰므로,
// 사파리의 speechSynthesis로 같은 모양(ttsState, speak, exit)을 만들어 준다. 편 코드는 손대지 않는다.
// 주의: 이 코드는 String.replace의 바꿀 문자열로 들어가므로 달러 기호를 쓰지 않는다.
(function () {
  if (window.Android || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  var ss = window.speechSynthesis, V = null, n = 0;
  function pick() {
    var vs = []; try { vs = ss.getVoices() || []; } catch (e) {}
    n = vs.length;
    var ja = vs.filter(function (v) { return /^ja/i.test(v.lang); });
    V = ja.filter(function (v) { return v.localService; })[0] || ja[0] || null;
  }
  pick();
  try { ss.addEventListener('voiceschanged', pick); } catch (e) { ss.onvoiceschanged = pick; }
  function go(text, rate) {
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP'; if (V) u.voice = V; u.rate = rate || 1;
    ss.speak(u);
  }
  window.Android = {
    // 목소리 목록이 아직 안 왔으면(사파리는 늦게 줌) 일단 되는 것으로 보고 lang만 정해 읽는다
    ttsState: function () { pick(); return (V || n === 0) ? 1 : 0; },
    speak: function (text, rate) {
      try {
        // 사파리는 cancel 바로 뒤 speak를 가끔 버리므로, 읽는 중일 때만 멈추고 잠깐 뒤 읽는다
        if (ss.speaking || ss.pending) { ss.cancel(); setTimeout(function () { go(text, rate); }, 80); }
        else go(text, rate);
      } catch (e) {}
    },
    exit: function () { try { parent.__back && parent.__back(); } catch (e) {} },
    web: true
  };
  // 편을 떠나면 읽던 것 멈춤
  window.addEventListener('pagehide', function () { try { ss.cancel(); } catch (e) {} });
})();
