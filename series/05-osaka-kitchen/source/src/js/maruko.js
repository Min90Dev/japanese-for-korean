// 마루코짱: 오프닝에서 이야기와 노는 법을 안내하는 작은 요정. 시리즈 공통 파일 (모든 게임이 같은 사본을 쓴다).
// 만화 캐릭터(창작)이고, 실제 인물 사진은 그림 참고로만 썼다. 사진·이름표 글자는 어디에도 넣지 않는다.
// 겉모습: 곱슬곱슬 풍성한 검은 머리, 눈을 감고 활짝 웃는 얼굴, 파란 폴로셔츠, 목걸이 끈 + 빈 카드, 검은 손목시계,
//         커다란 잎사귀 지팡이, 투명한 작은 날개와 반짝이.
// 쓰는 법 (README.md 참고):
//   MARUKO.svg(emo)              → <svg> 문자열 (emo: 'h' 활짝 웃음(기본) · 'n' 눈 뜨고 웃음 · 'o' 놀람 · 'w' 윙크)
//   MARUKO.html(scene, {ja})     → 오프닝 장면 위에 얹는 요정 + 말풍선 HTML. scene.mk 가 없으면 ''.
//        scene.mk     표정 (위의 emo)
//        scene.mkSay  말풍선 글 (게임 화면 언어. 한국어·라오어·태국어 등 아무 글자나)
//        scene.mkJp   (선택) 말풍선 위쪽에 보일 일본어/한국어 등 '배우는 말' 한 줄. ja 함수를 주면 그걸로 루비를 붙인다
//        scene.mkPos  (선택) 'l' 왼쪽 · 'r' 오른쪽 · 기본 가운데
//        scene.mkLow  (선택) 1 이면 말풍선을 화면 아래쪽(자막 자리)에 둔다. 그림이 화면 위쪽만 차지하는 엔진용
//   MARUKO.NAME                  → 말풍선 이름표 (기본 '마루코짱'. 게임에서 바꿔도 된다: MARUKO.NAME = 'ມາຣຸໂກະຈັງ')
// CSS는 처음 불릴 때 <head>에 한 번 넣는다. 인터넷·외부 파일 없음.
(function () {
  const LINE = '#3a2a3a', SKIN = '#ffe3cf', SKIN2 = '#f2c4a8', HAIR = '#1f1a24', HAIR2 = '#3a3346';
  const POLO = '#22618a', POLO2 = '#1a4c6e', LEAF = '#6cc04a', LEAF2 = '#3f8f2e';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let uid = 0;

  // 곱슬머리: 동그라미 덩어리를 겹쳐 뭉게뭉게
  const blobs = (pts, col) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`).join('');
  function hairBack() {
    return blobs([[66, 98, 24], [174, 98, 24], [62, 126, 20], [178, 126, 20], [70, 150, 15], [170, 150, 15], [80, 64, 30], [160, 64, 30], [120, 50, 36], [98, 52, 30], [142, 52, 30]], HAIR);
  }
  function hairFront() {
    // 앞머리: 이마를 덮는 물결 + 양옆 곱슬 + 위로 뻗친 몇 가닥
    let s = `<path d="M64,104 C58,58 96,38 120,40 C150,38 184,60 176,104 C170,92 160,84 152,92 C146,80 136,76 128,86 C122,74 108,74 102,86 C96,78 84,78 80,92 C76,86 68,90 64,104 Z" fill="${HAIR}"/>`;
    s += blobs([[70, 104, 11], [170, 104, 11], [66, 118, 9], [174, 118, 9]], HAIR);
    s += `<path d="M110,42 C104,28 112,18 122,20 C116,26 118,34 124,40 Z M138,46 C142,32 154,30 160,38 C152,38 146,44 146,50 Z M88,54 C80,44 84,34 92,32 C90,40 94,46 98,50 Z" fill="${HAIR}"/>`;
    s += `<path d="M84,90 q-4,10 4,14 q-2,-8 6,-12 Z M104,84 q-6,12 2,16 q0,-9 8,-12 Z M126,84 q-2,12 8,14 q-4,-8 2,-13 Z M146,88 q2,10 10,12 q-4,-7 0,-12 Z" fill="${HAIR}"/>`;
    // 머리 윤기(곱슬 결)
    s += `<path d="M92,62 q8,-8 16,0 M126,56 q8,-8 16,0 M150,70 q6,-6 12,2 M76,80 q5,-7 11,-1" stroke="${HAIR2}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    return s;
  }
  function face(emo) {
    let s = `<ellipse cx="66" cy="118" rx="7" ry="10" fill="${SKIN}" stroke="${LINE}" stroke-width="2.5"/><ellipse cx="174" cy="118" rx="7" ry="10" fill="${SKIN}" stroke="${LINE}" stroke-width="2.5"/>`;
    s += `<path d="M68,108 C68,58 172,58 172,108 C172,146 148,166 120,166 C92,166 68,146 68,108 Z" fill="${SKIN}" stroke="${LINE}" stroke-width="3"/>`;
    s += `<ellipse cx="88" cy="132" rx="11" ry="6" fill="#ff8aa8" opacity=".7"/><ellipse cx="152" cy="132" rx="11" ry="6" fill="#ff8aa8" opacity=".7"/>`;
    const arcEye = x => `<path d="M${x - 11},${118} Q${x},${104} ${x + 11},${118}" stroke="${LINE}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
    const openEye = x => `<ellipse cx="${x}" cy="114" rx="7.5" ry="10" fill="#2a1a20"/><circle cx="${x + 2.5}" cy="110" r="3" fill="#fff"/>`;
    const bigEye = x => `<circle cx="${x}" cy="113" r="10" fill="#fff" stroke="${LINE}" stroke-width="3"/><circle cx="${x}" cy="114" r="4" fill="#2a1a20"/>`;
    const brows = (d = 0) => `<path d="M90,${96 - d} q8,-5 16,0 M134,${96 - d} q8,-5 16,0" stroke="${HAIR}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    // 크게 웃는 입 (윗니 보임)
    const grin = `<path d="M98,134 Q120,166 142,134 Z" fill="#b8344f" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/><path d="M101,136 L139,136 L136,142 Q120,146 104,142 Z" fill="#fff"/><path d="M108,152 Q120,158 132,152 Q120,148 108,152 Z" fill="#ff7f95"/>`;
    switch (emo) {
      case 'o': s += brows(4) + bigEye(98) + bigEye(142) + `<ellipse cx="120" cy="144" rx="8" ry="10" fill="#7a2030" stroke="${LINE}" stroke-width="2.5"/>`; break;
      case 'n': s += brows() + openEye(98) + openEye(142) + grin; break;
      case 'w': s += brows() + arcEye(98) + openEye(142) + grin; break;
      default: s += brows(-1) + arcEye(98) + arcEye(142) + grin;
    }
    return s;
  }
  function wings(id) {
    const w = (sx) => `<g class="mk-w${sx > 0 ? 'r' : 'l'}"><path d="M120,190 C${120 + sx * 34},${96} ${120 + sx * 118},${92} ${120 + sx * 108},${158} C${120 + sx * 100},${190} ${120 + sx * 50},${204} 120,192 Z" fill="url(#mkw${id})" stroke="#7fbfe6" stroke-width="2.5"/>` +
      `<path d="M120,196 C${120 + sx * 54},${206} ${120 + sx * 84},${222} ${120 + sx * 70},${250} C${120 + sx * 54},${266} ${120 + sx * 24},${236} 120,200 Z" fill="url(#mkw${id})" stroke="#7fbfe6" stroke-width="2.5"/>` +
      `<path d="M${120 + sx * 22},176 C${120 + sx * 46},${128} ${120 + sx * 80},${118} ${120 + sx * 98},${128}" stroke="#ffffffcc" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
    return w(-1) + w(1);
  }
  function bodyAndArms() {
    // 다리 (검은 바지, 흰 운동화) - 둥실 떠 있도록 살짝 구부림
    let s = `<path d="M104,236 q-4,22 -12,30" stroke="#1d1d26" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M136,236 q6,18 16,26" stroke="#1d1d26" stroke-width="15" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="88" cy="270" rx="12" ry="7" fill="#f4f4f8" stroke="${LINE}" stroke-width="2.5"/><ellipse cx="156" cy="266" rx="12" ry="7" fill="#f4f4f8" stroke="${LINE}" stroke-width="2.5" transform="rotate(20 156 266)"/>`;
    // 왼팔 (화면 왼쪽): 반소매 + 살짝 내린 팔
    s += `<path d="M86,186 q-22,18 -24,40" stroke="${SKIN}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M86,186 q-22,18 -24,40" stroke="${LINE}" stroke-width="17" fill="none" stroke-linecap="round" opacity=".0"/>`;
    s += `<circle cx="62" cy="228" r="8" fill="${SKIN}" stroke="${LINE}" stroke-width="2.5"/>`;
    // 몸통: 폴로셔츠
    s += `<path d="M84,178 C74,190 76,226 84,242 L156,242 C164,226 166,190 156,178 C146,170 132,168 120,168 C108,168 94,170 84,178 Z" fill="${POLO}" stroke="${LINE}" stroke-width="3"/>`;
    s += `<path d="M84,178 L70,196 L84,206 Z" fill="${POLO}" stroke="${LINE}" stroke-width="2.5"/><path d="M156,178 L172,194 L158,206 Z" fill="${POLO}" stroke="${LINE}" stroke-width="2.5"/>`;
    // 깃 + 단추 여밈
    s += `<path d="M104,168 L120,184 L110,192 Z" fill="${POLO2}" stroke="${LINE}" stroke-width="2.5"/><path d="M136,168 L120,184 L130,192 Z" fill="${POLO2}" stroke="${LINE}" stroke-width="2.5"/>`;
    s += `<path d="M120,184 L120,206" stroke="${POLO2}" stroke-width="3"/><circle cx="120" cy="192" r="2.2" fill="#e8eef4"/><circle cx="120" cy="201" r="2.2" fill="#e8eef4"/>`;
    // 목걸이 끈 + 빈 카드 (글자 없음)
    s += `<path d="M106,172 L114,214 M134,172 L126,214" stroke="#22222a" stroke-width="2.5"/>`;
    s += `<rect x="110" y="212" width="20" height="25" rx="3" fill="#eef7f4" stroke="${LINE}" stroke-width="2"/><rect x="113" y="228" width="14" height="5" rx="1.5" fill="#5cc08a"/><rect x="114" y="217" width="12" height="2.5" rx="1" fill="#b9d6e6"/>`;
    // 오른팔 (화면 오른쪽): 위로 들어 잎사귀 지팡이를 쥠 + 검은 손목시계
    s += `<path d="M156,186 q18,-6 26,-26" stroke="${SKIN}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
    s += `<rect x="171" y="162" width="16" height="10" rx="3" fill="#18181e" transform="rotate(-55 179 167)"/><circle cx="179" cy="167" r="3" fill="#5a5a66"/>`;
    return s;
  }
  function wand() {
    // 잎사귀 지팡이: 줄기 + 손바닥처럼 갈라진 큰 잎
    let s = `<path d="M184,158 C188,130 192,104 200,80" stroke="${LEAF2}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += `<g class="mk-leaf"><g transform="translate(200 80) scale(1.35) translate(-200 -80)"><path d="M200,80 C182,78 170,62 176,48 C184,54 188,52 186,42 C196,48 200,44 200,32 C206,42 212,42 216,36 C218,46 222,50 230,48 C232,62 220,76 200,80 Z" fill="${LEAF}" stroke="${LEAF2}" stroke-width="2.5" stroke-linejoin="round"/>`;
    s += `<path d="M200,80 L184,54 M200,80 L200,40 M200,80 L216,46 M200,80 L224,58" stroke="${LEAF2}" stroke-width="1.8" fill="none" opacity=".8"/></g></g>`;
    s += `<circle cx="188" cy="166" r="9" fill="${SKIN}" stroke="${LINE}" stroke-width="2.5"/>`;
    return s;
  }
  const star = (x, y, r, c, cls) => `<path class="${cls || ''}" d="M${x},${y - r} L${x + r * 0.3},${y - r * 0.3} L${x + r},${y} L${x + r * 0.3},${y + r * 0.3} L${x},${y + r} L${x - r * 0.3},${y + r * 0.3} L${x - r},${y} L${x - r * 0.3},${y - r * 0.3} Z" fill="${c}"/>`;

  function svg(emo) {
    const id = ++uid;
    let s = `<svg class="mk-svg" viewBox="14 0 244 292" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(MARUKO.NAME)}">`;
    s += `<defs><radialGradient id="mkw${id}" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".6" stop-color="#d4f0ff" stop-opacity=".8"/><stop offset="1" stop-color="#ffc8e8" stop-opacity=".75"/></radialGradient></defs>`;
    s += `<ellipse cx="120" cy="286" rx="40" ry="5" fill="#000" opacity=".12" class="mk-shadow"/>`;
    s += wings(id) + hairBack() + bodyAndArms() + face(emo) + hairFront() + wand();
    s += star(232, 26, 9, '#fff6a8', 'mk-s1') + star(170, 30, 6, '#ffffff', 'mk-s2') + star(240, 92, 6, '#ffd6f0', 'mk-s3') + star(46, 60, 7, '#fff6a8', 'mk-s2');
    return s + '</svg>';
  }

  const CSS = `
.mk-fly{position:absolute;left:0;right:0;top:4%;display:flex;flex-direction:column;align-items:center;z-index:6;pointer-events:none;animation:mkIn .5s ease-out both}
.mk-fly.mk-l{align-items:flex-start;padding-left:4%}.mk-fly.mk-r{align-items:flex-end;padding-right:4%}
.mk-fly .mk-body{width:min(40vw,30vh,230px);animation:mkBob 2.2s ease-in-out infinite}
.mk-svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 4px 10px #ffffff88)}
.mk-svg .mk-wl,.mk-svg .mk-wr{transform-box:view-box;transform-origin:120px 192px;animation:mkFlap .42s ease-in-out infinite alternate}
.mk-svg .mk-wr{animation-delay:.05s}
.mk-svg .mk-leaf{transform-box:view-box;transform-origin:200px 80px;animation:mkWave 1.6s ease-in-out infinite alternate}
.mk-svg .mk-s1,.mk-svg .mk-s2,.mk-svg .mk-s3{animation:mkTw 1.4s ease-in-out infinite alternate}
.mk-svg .mk-s2{animation-delay:.5s}.mk-svg .mk-s3{animation-delay:.9s}
.mk-bub{position:relative;margin-top:2px;max-width:min(88vw,520px);background:#fffdf8;color:#2a2230;border:3px solid #3a2a3a;border-radius:18px;padding:.55em .9em .6em;box-shadow:0 6px 0 #3a2a3a33;font-size:clamp(15px,4.3vw,21px);line-height:1.45;text-align:center;word-break:keep-all;overflow-wrap:break-word;animation:mkPop .35s .15s ease-out both}
.mk-bub:before{content:"";position:absolute;top:-13px;left:50%;margin-left:-11px;border:11px solid transparent;border-top:0;border-bottom:13px solid #3a2a3a}
.mk-bub:after{content:"";position:absolute;top:-8px;left:50%;margin-left:-8px;border:8px solid transparent;border-top:0;border-bottom:9px solid #fffdf8}
.mk-l .mk-bub:before,.mk-l .mk-bub:after{left:22%}.mk-r .mk-bub:before,.mk-r .mk-bub:after{left:78%}
.mk-fly.mk-low{bottom:0}.mk-low .mk-bub{position:absolute;left:0;right:0;bottom:11%;margin:0 auto;width:max-content}.mk-low .mk-bub:before,.mk-low .mk-bub:after{display:none}
.mk-name{position:absolute;top:-.95em;left:.8em;background:#22618a;color:#fff;border:2px solid #3a2a3a;border-radius:10px;padding:0 .5em;font-size:.72em;font-weight:700;line-height:1.5}
.mk-jp{display:block;font-size:1.05em;font-weight:700;color:#7a2a5a;margin:.15em 0 .1em}
.mk-say{display:block}
@keyframes mkBob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-10px) rotate(2deg)}}
@keyframes mkFlap{from{transform:scaleX(1)}to{transform:scaleX(.72)}}
@keyframes mkWave{from{transform:rotate(-8deg)}to{transform:rotate(10deg)}}
@keyframes mkTw{from{opacity:.25;transform:scale(.7)}to{opacity:1;transform:scale(1.1)}}
@keyframes mkIn{from{opacity:0;transform:translateY(-24px) scale(.85)}to{opacity:1;transform:none}}
@keyframes mkPop{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}
@media (orientation:landscape){.mk-fly,.mk-fly.mk-l,.mk-fly.mk-r{right:auto;width:44%;align-items:center;padding:0}.mk-fly .mk-body{width:min(22vw,34vh,230px)}.mk-bub{font-size:clamp(14px,2.3vw,20px);max-width:96%}.mk-fly.mk-low{bottom:auto}.mk-low .mk-bub{position:relative;bottom:auto;width:auto}.mk-low .mk-bub:before,.mk-low .mk-bub:after{display:block}}
@media (prefers-reduced-motion:reduce){.mk-fly,.mk-fly .mk-body,.mk-svg *{animation:none!important}}`;
  let cssDone = false;
  function css() {
    if (cssDone || typeof document === 'undefined') return; cssDone = true;
    const st = document.createElement('style'); st.id = 'maruko-css'; st.textContent = CSS; document.head.appendChild(st);
  }
  function html(sc, opt) {
    if (!sc || !sc.mk) return '';
    css();
    const o = opt || {}, pos = (sc.mkPos === 'l' ? ' mk-l' : sc.mkPos === 'r' ? ' mk-r' : '') + (sc.mkLow ? ' mk-low' : '');
    const jp = sc.mkJp ? `<span class="mk-jp${o.ja ? ' ja' : ''}">${o.ja ? o.ja(sc.mkJp) : esc(sc.mkJp)}</span>` : '';
    const say = sc.mkSay ? `<span class="mk-say">${esc(o.sub ? o.sub(sc.mkSay) : sc.mkSay)}</span>` : '';
    return `<div class="mk-fly${pos}"><div class="mk-body">${svg(sc.mk)}</div>` +
      (jp || say ? `<div class="mk-bub"><span class="mk-name">${esc(MARUKO.NAME)}</span>${jp}${say}</div>` : '') + `</div>`;
  }
  // 일본어/배우는 말의 읽기용 글(루비 [よみ] 제거)
  const speak = s => String(s || '').replace(/([\u4e00-\u9fff\u3005\u3006\u30f6]+)\[([\u3040-\u30ff]+)\]/g, (m, k, r) => r);
  const MARUKO = { NAME: '마루코짱', svg, html, css, speak, CSS };
  if (typeof window !== 'undefined') window.MARUKO = MARUKO;
  if (typeof module !== 'undefined') module.exports = MARUKO;
})();
