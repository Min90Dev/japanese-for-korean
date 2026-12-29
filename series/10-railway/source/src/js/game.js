// 게임별 설정: 화면 문구(UI), 반응 말풍선(REACT), 인물(CAST), 엔진 설정(CONFIG), 오프닝 장면(OPENING).
// 썸통 일본어 시리즈 10 「다음 역, 일본어로 갑니다!」
window.UI = {
  title: '다음 역, 일본어로 갑니다!', sub: '썸통 일본어 시리즈 10 · 열차 여행 만화 게임',
  name: '주인공 이름', newGame: '처음부터', cont: '이어하기', chapters: '챕터 선택', album: '엔딩 앨범', vocab: '단어장', settings: '설정', back: '돌아가기',
  quizQ: '이 일본어는 무슨 뜻일까?', replyQ: '뭐라고 대답할까?', right: '정답!', wrong: '아니야, 다시 생각해 보자', hint: '힌트',
  words: '오늘의 일본어', next: '다음 페이지 ▶', page: '쪽', ending: '엔딩', toTitle: '처음 화면으로', toAlbum: '앨범 보기', locked: '아직 못 본 결말',
  learn: '일본어 이해도', magic: '창구 성공', textSize: '글자 크기', ttsRate: '읽어주기 속도', furi: '후리가나(읽는 법)', on: '보이기', off: '숨기기',
  reset: '모든 기록 지우기', resetQ: '정말 지울까요? 엔딩 앨범과 단어장도 지워져요.',
  noTts: '이 기기에는 일본어 음성이 없어요 (설정 > 텍스트 음성 변환에서 일본어를 받을 수 있어요)', noSave: '저장된 이야기가 없어요', menu: '메뉴', quit: '게임 끄기', close: '닫기',
  spellQ: '🎫 여행 한마디! 알맞은 일본어를 골라 말해 봐', spellOk: '통했다! 여행 순조 🎫', spellNg: '앗, 엉뚱한 말… 🚃💦', spellAns: '알맞은 말은',
  opening: '오프닝 보기', opSkip: '건너뛰기 ▶▶', opHint: '화면을 누르면 다음 장면으로',
  credits: '그림·이야기·인물·열도·노선은 모두 창작이에요. 일본어 문장은 Claude가 쓴 것으로 원어민 검수 전이에요. 글꼴: Noto Sans JP (SIL OFL 1.1).',
  defName: '서아', played: '본 페이지',
};
// 반응 말풍선: [일본어, 한국어 뜻, 표정]
window.REACT = {
  like: ['いいね！', '좋아!', 'h'], happy: ['あはは！', '하하하!', 'h'], blush: ['え…えっ？！', '어… 어?!', 'b'], what: ['え？', '응?', 'o'],
  shock: ['なんだって？！', '뭐라고?!', 'o'], sad: ['そう…', '그래…', 's'], laugh: ['ぷはは！', '푸하하!', 'h'], hmph: ['ふん。', '흥.', 'c'],
  thanks: ['ありがとう。', '고마워.', 'h'], angry: ['むむむ！', '으으으!', 'a'], wow: ['わあ！', '우와!', 'o'], cry: ['うう…', '흑흑…', 'cry'],
  ok: ['わかった。', '알았어.', 'n'], cute: ['かわいい…', '귀여워…', 'b'], no: ['だめ！', '안 돼!', 'a'], hm: ['うーん…？', '음…?', 'n'],
  cool: ['やるね。', '제법인걸.', 'c'], sorry: ['ごめん…', '미안…', 's'], pound: ['ドキドキ…', '두근두근…', 'b'], yes: ['はい！', '네!', 'h'],
  good: ['すごい！', '대단해!', 'o'], hungry: ['おなか すいた…', '배고파…', 's'],
  go: ['しゅっぱつ！', '출발!', 'h'], tasty: ['うまい！', '맛있다!', 'h'], ticket: ['きっぷ、きっぷ！', '차표, 차표!', 'h'],
};
// 인물 (모두 창작, 사람은 모두 성인). P 는 차표 정령(kip).
window.CAST = {
  me: { hair: 'long', hc: '#5a3420', oc: '#f0c060', ac: '#ffffff', eye: '#4a2b1a', acc: 'bag', big: 0, name: '나' },
  mg: { hair: 'long', hc: '#5a3420', oc: '#3a8ad0', ac: '#ffd36b', eye: '#4a2b1a', acc: 'scarf', big: 0, name: '나' },
  A: { hair: 'short', hc: '#1a1a2a', oc: '#1e2c5a', ac: '#ffd36b', eye: '#2a4a7a', acc: 'conductor', big: 1, name: '차장 미나토' },
  K: { hair: 'spiky', hc: '#c0502a', oc: '#e05a3a', ac: '#ffffff', eye: '#6a3a1a', acc: 'tray', big: 2, name: '에키벤 장수 타이가' },
  R: { hair: 'wavy', hc: '#6a5a8a', oc: '#5a8a5a', ac: '#e8e0c8', eye: '#4a3a6a', acc: 'camera', big: 1, name: '사진가 나기' },
  Z: { hair: 'priest', hc: '#2a2a2a', oc: '#5a2a3a', ac: '#e8d8b8', eye: '#5a3a2a', acc: 'haori', big: 1, name: '료칸 젊은 주인 코우' },
  P: { kip: 1, name: '키프(차표 정령)' },
  E: { hair: 'bowl', hc: '#b8b8b8', oc: '#1e2c5a', ac: '#ffd36b', eye: '#4a3a2a', acc: 'beard', big: 1, name: '역장님' },
  O: { hair: 'bun', hc: '#cfcfcf', oc: '#8a6aa0', ac: '#ffffff', eye: '#4a3020', acc: '', big: 0, name: '우메 할머니' },
  H: { hair: 'bun', hc: '#e0e0e0', oc: '#7a2a3a', ac: '#e8d8b8', eye: '#4a3020', acc: 'haori', big: 0, name: '여주인 할머니' },
  G: { hair: 'prince', hc: '#5a5a5a', oc: '#2a2a34', ac: '#3a6ac0', eye: '#3a3a4a', acc: 'glasses', big: 1, name: '구조 본부장' },
  Q: { hair: 'pony', hc: '#2a1a14', oc: '#3a6ac0', ac: '#ffffff', eye: '#3a2a1a', acc: '', big: 0, name: '창구 직원' },
  W: { hair: 'short', hc: '#6a5a4a', oc: '#a87a4a', ac: '#ffffff', eye: '#4a3a2a', acc: '', big: 1, name: '역 사람' },
  C: { hair: 'short', hc: '#3a3a3a', oc: '#7a8a9a', ac: '#ffffff', eye: '#3a3a3a', acc: '', big: 1, name: '승객' },
};
const TICKET = `<svg class="ring" viewBox="-60 -60 120 120"><circle r="54" fill="none" stroke="#ffd36b" stroke-width="3"/><circle r="42" fill="none" stroke="#9fd0ff" stroke-width="2" stroke-dasharray="8 5"/><rect x="-32" y="-20" width="64" height="40" rx="5" fill="#fff6d8" stroke="#fff" stroke-width="2"/><rect x="-32" y="6" width="64" height="7" fill="#3a8ad0"/><circle cx="20" cy="-10" r="4" fill="#c9a24a"/><path d="M-24,-10 l28,0" stroke="#c9a24a" stroke-width="3"/></svg>`;
window.CONFIG = {
  key: 'ssumtong-ja.railway',
  flags: ['bento', 'kip', 'stamp'],     // 에키벤 먹기, 키프와의 우정, 역 스탬프 모으기
  flagNeed: [6, 7, 4],                  // 특별 결말 X4, X3, X5 문턱
  hi: { A: 45, K: 41, R: 45, Z: 43 }, hiCommon: 9,
  heartColor: { A: '#7ab8ff', K: '#ff8a5a', R: '#8ad07a', Z: '#e07aa0' },
  heroBg: 'bridge', hero: [['A', 'n'], ['K', 'h'], ['mg', 'h'], ['P', 'h'], ['R', 'n'], ['Z', 'c']],
  ring: TICKET,
  hints: {
    1: '높은 호감 · 함께 가는 갈림길 · 일본어 고백 · 이해도 80%·창구 60% 이상',
    2: '높은 호감 · 일본어 고백', 3: '높은 호감 · 한국어로 대답', 4: '높은 호감 · 마음을 숨김',
    5: '낮은 호감 · 일본어로 대답', 6: '낮은 호감 · 한국어로 대답', 7: '낮은 호감 · 마음을 숨김',
    8: '혼자 가는 갈림길 · 높은 호감 · 일본어 고백', 9: '혼자 가는 갈림길 · 높은 호감 · 한국어로 대답',
    10: '혼자 가는 갈림길 · 마음을 숨기거나 호감이 낮음', 11: '혼자 가는 갈림길 · 낮은 호감',
  },
  css: `#title{background:radial-gradient(circle at 50% 18%,#fff0c8,#8ac0f0 50%,#1e2c5a)}
#reader,#listScr{background:#22304e!important}
.top{background:#141e38ee}
.chcard{background:linear-gradient(135deg,#3a8ad0,#f0a040)}
.spell{background:linear-gradient(160deg,#141e38,#2a5aa0 60%,#f0c060)}
.logo{text-shadow:0 3px 0 #1e2c5a,0 0 18px #f0c060}`,
};
// 오프닝: 장면마다 배경(bg), 인물(cast), 설명(cap), 일본어 대사(jp, 한국어 ko, 말하는 이 who), 움직임(fx: pan/zoom/shake), 길이(ms)
window.OPENING = [
  { bg: 'platform', cast: [['me', 's']], cap: '서울의 취업 준비생 {N}, 24살. 면접에 또 떨어진 밤, 역 뽑기 기계에서 이상한 차표가 나왔다.', dur: 4300 },
  { bg: 'nighttrain', cast: [], fx: 'pan', cap: '깜빡 잠든 사이, 기차는 무지개 위를 달리고…', jp: 'まもなく、さくら駅[えき]です。', ko: '곧 사쿠라역입니다.', who: 'A', dur: 4100 },
  { bg: 'platform', cast: [['P', 'h']], fx: 'zoom', jp: 'ぼくは キップ！きみの きっぷだよ！', ko: '나는 키프! 네 차표야!', who: 'P', dur: 3900 },
  { bg: 'madoguchi', cast: [['Q', 'n']], cap: '여기는 일본어만 쓰는 열도. 표 한 장 사는 것부터 모험이다!', jp: 'どちらまで ですか？', ko: '어디까지 가세요?', who: 'Q', dur: 4000 },
  { bg: 'platform', cast: [['me', 'o']], fx: 'zoom', mk: 'h', mkLow: 1, mkJp: 'やっほー！マルコだよ。', mkSay: '안녕, 나는 안내 요정 마루코짱! 여기는 일본어만 쓰는 열도. 차표 한 장도 일본어로 사야 해!', dur: 4200 },
  { bg: 'ekiben', cast: [['K', 'h'], ['R', 'n']], fx: 'pan', jp: 'えきべん、いかがですか！', ko: '에키벤 드시겠어요!', who: 'K', dur: 3900 },
  { bg: 'ryokan', cast: [['Z', 'h'], ['A', 'n']], jp: 'ようこそ、いらっしゃいませ。', ko: '어서 오세요, 환영합니다.', who: 'Z', dur: 3900 },
  { bg: 'snowstation', cast: [['G', 'c']], fx: 'zoom', cap: '그런데 이 노선이 곧 사라진다고?', jp: 'この 路線[ろせん]は 廃止[はいし]だ。', ko: '이 노선은 폐지다.', who: 'G', dur: 4100 },
  { bg: 'sparkle', cast: [], fx: 'zoom', mk: 'n', mkLow: 1, mkSay: '역무원 말을 듣고 먼저 뜻을 맞혀 봐. 그다음 대답을 고르면 돼!', dur: 3800 },
  { bg: 'sparkle', cast: [['mg', 'h']], fx: 'zoom', mk: 'w', mkLow: 1, mkSay: '대답에 따라 이야기가 갈라져. 결말은 50개! 몇 개나 모을까?', dur: 3600 },
  { bg: 'bridge', cast: [['A', 'h'], ['K', 'h'], ['mg', 'h'], ['R', 'h'], ['Z', 'h']], title: 1, fx: 'zoom', dur: 5200 },
];
