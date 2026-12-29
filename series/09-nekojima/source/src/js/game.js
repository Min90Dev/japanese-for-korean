// 게임별 설정: 화면 문구(UI), 반응 말풍선(REACT), 인물(CAST), 엔진 설정(CONFIG), 오프닝 장면(OPENING).
// 썸통 일본어 시리즈 9 「고양이 섬에선 냥도 통해!」
window.UI = {
  title: '고양이 섬에선 냥도 통해!', sub: '썸통 일본어 시리즈 9 · 고양이 섬 힐링 만화 게임',
  name: '주인공 이름', newGame: '처음부터', cont: '이어하기', chapters: '챕터 선택', album: '엔딩 앨범', vocab: '단어장', settings: '설정', back: '돌아가기',
  quizQ: '이 일본어는 무슨 뜻일까?', replyQ: '뭐라고 대답할까?', right: '정답!', wrong: '아니야, 다시 생각해 보자', hint: '힌트',
  words: '오늘의 일본어', next: '다음 페이지 ▶', page: '쪽', ending: '엔딩', toTitle: '처음 화면으로', toAlbum: '앨범 보기', locked: '아직 못 본 결말',
  learn: '일본어 이해도', magic: '방울 성공', textSize: '글자 크기', ttsRate: '읽어주기 속도', furi: '후리가나(읽는 법)', on: '보이기', off: '숨기기',
  reset: '모든 기록 지우기', resetQ: '정말 지울까요? 엔딩 앨범과 단어장도 지워져요.',
  noTts: '이 기기에는 일본어 음성이 없어요 (설정 > 텍스트 음성 변환에서 일본어를 받을 수 있어요)', noSave: '저장된 이야기가 없어요', menu: '메뉴', quit: '게임 끄기', close: '닫기',
  spellQ: '🔔 마음 방울! 알맞은 일본어를 말해 봐', spellOk: '딸랑! 마음이 통했다 🔔', spellNg: '방울이 조용하다… 💦', spellAns: '알맞은 말은',
  opening: '오프닝 보기', opSkip: '건너뛰기 ▶▶', opHint: '화면을 누르면 다음 장면으로',
  credits: '그림·이야기·인물·섬은 모두 창작이에요. 일본어 문장은 Claude가 쓴 것으로 원어민 검수 전이에요. 글꼴: Noto Sans JP (SIL OFL 1.1).',
  defName: '지우', played: '본 페이지',
};
// 반응 말풍선: [일본어, 한국어 뜻, 표정]
window.REACT = {
  like: ['いいね！', '좋아!', 'h'], happy: ['あはは！', '하하하!', 'h'], blush: ['え…えっ？！', '어… 어?!', 'b'], what: ['え？', '응?', 'o'],
  shock: ['なんだって？！', '뭐라고?!', 'o'], sad: ['そう…', '그래…', 's'], laugh: ['ぷはは！', '푸하하!', 'h'], hmph: ['ふん。', '흥.', 'c'],
  thanks: ['ありがとう。', '고마워.', 'h'], angry: ['むむむ！', '으으으!', 'a'], wow: ['わあ！', '우와!', 'o'], cry: ['うう…', '흑흑…', 'cry'],
  ok: ['わかった。', '알았어.', 'n'], cute: ['かわいい…', '귀여워…', 'b'], no: ['だめ！', '안 돼!', 'a'], hm: ['うーん…？', '음…?', 'n'],
  cool: ['やるね。', '제법인걸.', 'c'], sorry: ['ごめん…', '미안…', 's'], pound: ['ドキドキ…', '두근두근…', 'b'], yes: ['はい！', '네!', 'h'],
  good: ['すごい！', '대단해!', 'o'], hungry: ['おなか すいた…', '배고파…', 's'],
  nya: ['にゃーん！', '냐앙!', 'h'], purr: ['ゴロゴロ…', '골골…', 'b'], fsh: ['シャーッ！', '하악!', 'a'],
};
// 인물 (모두 창작, 사람은 모두 성인). 고양이는 cat: {cc 몸, pc 얼룩, sc 줄무늬, ec 눈, bell 방울, big, small, wise}
window.CAST = {
  me: { hair: 'pony', hc: '#3a2418', oc: '#8ac8e8', ac: '#ffffff', eye: '#4a2b1a', acc: 'bag', big: 0, name: '나' },
  mg: { hair: 'pony', hc: '#3a2418', oc: '#ff9fb8', ac: '#ffd36b', eye: '#4a2b1a', acc: 'shell', big: 0, name: '나' },
  A: { hair: 'short', hc: '#2a3450', oc: '#f4f0e6', ac: '#26324a', eye: '#3a5a8a', acc: 'cap', big: 1, name: '등대지기 하루' },
  K: { hair: 'spiky', hc: '#5a3218', oc: '#2f7fc0', ac: '#ffd36b', eye: '#5a3a1a', acc: 'towel', big: 2, name: '어부 소타' },
  R: { hair: 'wavy', hc: '#5a7a6a', oc: '#ffffff', ac: '#7ac0b0', eye: '#3a6a5a', acc: 'stetho', big: 1, name: '수의사 시온' },
  Z: { hair: 'idol', hc: '#15151c', oc: '#2a2a3a', ac: '#ffd36b', eye: '#ffd23a', acc: 'catears', big: 1, name: '쿠로' },
  C: { cat: { cc: '#26262e', ec: '#ffd23a', bell: 1 }, name: '검은 고양이 쿠로' },
  M: { cat: { cc: '#fffaf2', pc: '#f0a040', ec: '#7ac04a' }, name: '미케' },
  B: { cat: { cc: '#e8a050', sc: '#a85a20', ec: '#c0a030', big: 1, wise: 1 }, name: '보스 고양이 토라' },
  P: { cat: { cc: '#d8d8e0', sc: '#8a8a98', ec: '#6ab0e0', small: 1 }, name: '아기 고양이 치비' },
  S: { cat: { cc: '#f4f4f0', ec: '#9ab0c8', wise: 1 }, name: '시로 할머니' },
  L: { cat: { cc: '#ffffff', ec: '#7ad0ff', bell: 1, big: 1 }, name: '하얀 고양이님' },
  V: { cat: { cc: '#f3c27a', sc: '#c98a3a', ec: '#7ac04a' }, name: '섬 고양이' },
  T: { hair: 'bun', hc: '#d8d8d8', oc: '#c86a8a', ac: '#ffffff', eye: '#4a3020', acc: 'apron', big: 0, name: '하나에 할머니' },
  Y: { hair: 'bowl', hc: '#9a9a9a', oc: '#5a7a5a', ac: '#e8e0c8', eye: '#4a3a2a', acc: 'beard', big: 1, name: '겐 이장님' },
  G: { hair: 'prince', hc: '#c8a050', oc: '#3a3a4a', ac: '#e03a3a', eye: '#5a4a3a', acc: 'glasses', big: 1, name: '가네다 사장' },
  W: { hair: 'short', hc: '#6a5a4a', oc: '#a87a4a', ac: '#ffffff', eye: '#4a3a2a', acc: '', big: 1, name: '섬 사람' },
};
const BELL = `<svg class="ring" viewBox="-60 -60 120 120"><circle r="54" fill="none" stroke="#ffd36b" stroke-width="3"/><circle r="42" fill="none" stroke="#9fe0ff" stroke-width="2" stroke-dasharray="5 5"/><path d="M-22,14 Q-22,-30 0,-32 Q22,-30 22,14 Z" fill="#ffd36b" stroke="#fff" stroke-width="2"/><rect x="-26" y="12" width="52" height="7" rx="3" fill="#e05a3a"/><circle cy="26" r="6" fill="#fff"/></svg>`;
window.CONFIG = {
  key: 'ssumtong-ja.nekojima',
  flags: ['fish', 'mike', 'myst'],      // 고양이 돌보기, 미케와의 우정, 섬의 비밀 단서
  flagNeed: [6, 7, 4],                  // 특별 결말 X4, X3, X5 문턱
  hi: { A: 42, K: 41, R: 37, Z: 42 }, hiCommon: 6,
  heartColor: { A: '#ffd36b', K: '#5ab0ff', R: '#7ad0b0', Z: '#c08aff' },
  heroBg: 'harbor', hero: [['A', 'n'], ['K', 'h'], ['mg', 'h'], ['M', 'h'], ['R', 'n'], ['Z', 'c']],
  ring: BELL,
  hints: {
    1: '높은 호감 · 함께 가는 갈림길 · 일본어 고백 · 이해도 80%·방울 60% 이상',
    2: '높은 호감 · 일본어 고백', 3: '높은 호감 · 한국어로 대답', 4: '높은 호감 · 마음을 숨김',
    5: '낮은 호감 · 일본어로 대답', 6: '낮은 호감 · 한국어로 대답', 7: '낮은 호감 · 마음을 숨김',
    8: '혼자 가는 갈림길 · 높은 호감 · 일본어 고백', 9: '혼자 가는 갈림길 · 높은 호감 · 한국어로 대답',
    10: '혼자 가는 갈림길 · 마음을 숨기거나 호감이 낮음', 11: '혼자 가는 갈림길 · 낮은 호감',
  },
  css: `#title{background:radial-gradient(circle at 50% 18%,#ffe6b8,#7fd0e8 52%,#235a86)}
#reader,#listScr{background:#24465a!important}
.top{background:#173444ee}
.chcard{background:linear-gradient(135deg,#ff9a6a,#3ab0d0)}
.spell{background:linear-gradient(160deg,#0f3a5a,#2a7aa8 60%,#ffb86a)}
.logo{text-shadow:0 3px 0 #1a6a8a,0 0 18px #ffb86a}`,
};
// 오프닝: 장면마다 배경(bg), 인물(cast), 설명(cap), 일본어 대사(jp, 한국어 ko, 말하는 이 who), 움직임(fx: pan/zoom/shake), 길이(ms)
window.OPENING = [
  { bg: 'ferry', cast: [['me', 'o']], fx: 'shake', cap: '서울의 회사원 {N}, 26살. 겨우 얻은 휴가에 탄 배가 폭풍을 만났다.', jp: '危[あぶ]ない！', ko: '위험해!', who: 'W', dur: 4100 },
  { bg: 'beach', cast: [['M', 'o']], fx: 'zoom', cap: '눈을 뜨니 낯선 바닷가. 삼색 고양이가 얼굴을 들여다본다.', jp: 'だいじょうぶ？', ko: '괜찮아?', who: 'M', dur: 3900 },
  { bg: 'alley', cast: [['B', 'c'], ['V', 'o'], ['P', 'h']], fx: 'pan', cap: '여기는 고양이가 말을 하는 섬. 사람도 고양이도 일본어만 쓴다.', jp: 'にんげんだ！', ko: '인간이다!', who: 'V', dur: 3900 },
  { bg: 'alley', cast: [['me', 'o']], fx: 'zoom', mk: 'h', mkLow: 1, mkJp: 'やっほー！マルコだよ。', mkSay: '안녕, 나는 안내 요정 마루코짱! 여기는 고양이 섬. 고양이도 사람도 일본어로 말해!', dur: 4200 },
  { bg: 'lighthouse', cast: [['A', 'n']], cap: '섬의 등대는 날마다 빛이 약해지고…', jp: '灯台[とうだい]の 光[ひかり]が 弱[よわ]い。', ko: '등대의 빛이 약해.', who: 'A', dur: 3900 },
  { bg: 'harbor', cast: [['K', 'h'], ['R', 'n']], fx: 'pan', jp: 'ようこそ、鈴音島[すずねじま]へ！', ko: '스즈네섬에 온 걸 환영해!', who: 'K', dur: 3900 },
  { bg: 'night', cast: [['Z', 'c']], fx: 'zoom', cap: '달밤의 지붕 위, 고양이 귀를 가진 청년.', jp: '鈴[すず]が 鳴[な]らないと、この 島[しま]は…', ko: '방울이 울리지 않으면, 이 섬은…', who: 'Z', dur: 4400 },
  { bg: 'catshrine', cast: [['mg', 'h'], ['M', 'h']], cap: '말이 통하면, 마음 방울이 울린다.', jp: 'いっしょに がんばろう！', ko: '같이 힘내자!', who: 'M', dur: 3900 },
  { bg: 'sparkle', cast: [], fx: 'zoom', mk: 'n', mkLow: 1, mkSay: '누가 말하면 먼저 뜻을 맞혀 봐. 마음 방울이 울리면 성공이야!', dur: 3800 },
  { bg: 'sparkle', cast: [['mg', 'h']], fx: 'zoom', mk: 'w', mkLow: 1, mkSay: '대답에 따라 이야기가 갈라져. 결말은 50개! 몇 개나 모을까?', dur: 3600 },
  { bg: 'festival', cast: [['A', 'h'], ['K', 'h'], ['mg', 'h'], ['R', 'h'], ['Z', 'h']], title: 1, fx: 'zoom', dur: 5200 },
];
