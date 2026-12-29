// 게임마다 다른 것: 화면 문구, 인물, 루트·결말 규칙, 오프닝. (엔진 파일 art.js·book.js·app.js·opening.js는 시리즈 공통)
window.UI = {
  title: '코토바 퀘스트', sub: '말로 싸우는 용사 파티 · 일본어 만화 게임',
  name: '주인공 이름', newGame: '처음부터', cont: '이어하기', chapters: '퀘스트 선택', album: '엔딩 앨범', vocab: '단어장', settings: '설정', back: '돌아가기', opening: '오프닝 보기',
  quizQ: '이 일본어는 무슨 뜻일까?', replyQ: '뭐라고 대답할까?', right: '정답!', wrong: '아니야, 다시 생각해 보자', hint: '힌트',
  words: '오늘의 일본어', next: '다음 페이지 ▶', page: '쪽', ending: '엔딩', toTitle: '처음 화면으로', toAlbum: '앨범 보기', locked: '아직 못 본 결말',
  learn: '일본어 이해도', magic: '명령 성공', textSize: '글자 크기', ttsRate: '읽어주기 속도', furi: '후리가나(읽는 법)', on: '보이기', off: '숨기기',
  reset: '모든 기록 지우기', resetQ: '정말 지울까요? 엔딩 앨범과 단어장도 지워져요.',
  noTts: '이 기기에는 일본어 음성이 없어요 (설정 > 텍스트 음성 변환에서 일본어를 받을 수 있어요)', noSave: '저장된 이야기가 없어요', menu: '메뉴', quit: '게임 끄기', close: '닫기',
  // 전투(!b)
  battleQ: '⚔ 전투! 상황을 읽고 파티에 명령을 외쳐!', battleRound: '라운드', battleOk: '명령 성공!', battleNg: '명령 실패…', battleWin: '승리! 🏆', battleLose: '후퇴… 💦', battleAns: '알맞은 명령',
  spellQ: '✨ 주문!', spellOk: '성공! ✨', spellNg: '실패… 💦', spellAns: '정답은',
  rank: '길드 랭크', quest: 'QUEST',
  credits: '그림·이야기·인물은 모두 창작이에요. 일본어 문장은 Claude가 쓴 것으로 원어민 검수 전이에요. 글꼴: Noto Sans JP (SIL OFL 1.1).',
  defName: '하나', played: '본 페이지', skip: '건너뛰기 ▶▶', tapNext: '화면을 누르면 다음 장면',
};
// 반응 말풍선: [일본어, 한국어 뜻, 표정]
window.REACT = {
  like: ['いいね！', '좋아!', 'h'], happy: ['あはは！', '하하하!', 'h'], blush: ['え…えっ？！', '어… 어?!', 'b'], what: ['え？', '응?', 'o'],
  shock: ['なんだって？！', '뭐라고?!', 'o'], sad: ['そう…', '그래…', 's'], laugh: ['ぷはは！', '푸하하!', 'h'], hmph: ['ふん。', '흥.', 'c'],
  thanks: ['ありがとう。', '고마워.', 'h'], angry: ['むむむ！', '으으으!', 'a'], wow: ['わあ！', '우와!', 'o'], cry: ['うう…', '흑흑…', 'cry'],
  ok: ['わかった。', '알았어.', 'n'], cute: ['かわいい…', '귀여워…', 'b'], no: ['だめ！', '안 돼!', 'a'], hm: ['うーん…？', '음…?', 'n'],
  cool: ['やるな。', '제법인걸.', 'c'], sorry: ['ごめん…', '미안…', 's'], pound: ['ドキドキ…', '두근두근…', 'b'], yes: ['はい！', '네!', 'h'],
  good: ['すごい！', '대단해!', 'o'], hungry: ['おなか すいた…', '배고파…', 's'], leave: ['まかせろ！', '맡겨 줘!', 'h'], go: ['いくぞ！', '간다!', 'a'],
};
// 인물: hair 모양, hc 머리색, oc 옷색, ac 포인트색, eye 눈동자색, acc 장식(쉼표로 여럿), big 체격. 모두 창작 인물, 주요 인물은 모두 성인.
window.CAST = {
  me: { hair: 'long', hc: '#2b1d1a', oc: '#5a6a8a', ac: '#ffffff', eye: '#4a2b1a', acc: 'lanyard', big: 0, name: '나' },
  mg: { hair: 'long', hc: '#2b1d1a', oc: '#3b5bb6', ac: '#ffd36b', eye: '#4a2b1a', acc: 'mage,staff', big: 0, name: '나' },
  H: { hair: 'spiky', hc: '#e0483a', oc: '#2f6bd8', ac: '#ffffff', eye: '#2f4a8a', acc: 'circlet,sword', big: 2, name: '용사 하야테' },
  T: { hair: 'short', hc: '#7a4a2a', oc: '#8a6a4a', ac: '#c9a24a', eye: '#5a3a1a', acc: 'armor,scar', big: 3, name: '테츠' },
  N: { hair: 'idol', hc: '#7fc8a6', oc: '#3a5a4a', ac: '#e0a84a', eye: '#2a8a6a', acc: 'band,bow2', big: 1, name: '나기' },
  K: { hair: 'priest', hc: '#1c1c28', oc: '#2a1a3e', ac: '#c02a4a', eye: '#d8a030', acc: 'cape,darkcrown', big: 1, name: '미궁의 주인 쿠로' },
  M: { hair: 'pony', hc: '#c97a3a', oc: '#ff8f6a', ac: '#ffffff', eye: '#6a3a1a', acc: 'bow', big: 0, name: '미나' },
  G: { hair: 'bowl', hc: '#8a8a8a', oc: '#6a4a3a', ac: '#3a3a3a', eye: '#4a3020', acc: 'beard,apron2', big: 2, name: '곤조 아저씨' },
  O: { hair: 'hood', hc: '#2a2a3a', oc: '#1a1a2a', ac: '#7a5aff', eye: '#b07cff', acc: 'mask', big: 1, name: '말을 먹는 그림자 오보로' },
  W: { hair: 'short', hc: '#8a8a8a', oc: '#a87a4a', ac: '#ffffff', eye: '#4a3a2a', acc: '', big: 1, name: '마을 사람' },
  tv: { hair: 'spiky', hc: '#e0483a', oc: '#2f6bd8', ac: '#ffffff', eye: '#2f4a8a', acc: 'screen', big: 1, name: '게임 화면' },
  P: { dragon: 1, name: '포치' },
  B: { goblin: 1, name: '고블린' },
  S: { slime: 1, name: '슬라임' },
};
window.CFG = {
  key: 'kotoquest', jpFont: 'Kotoquest JP',
  LI: ['H', 'T', 'N', 'K'],
  heart: { H: '#ff7a6a', T: '#e0a84a', N: '#7fd8b6', K: '#b07cff' },
  flags: ['food', 'pochi', 'guild'],
  hi: { H: 57, T: 54, N: 53, K: 54 }, hiCommon: 8,
  heroCast: [['T', 'h'], ['H', 'h'], ['mg', 'h'], ['N', 'c'], ['K', 'c']], heroBg: 'dungeon',
  // 길드 랭크: 전투 명령을 맞힌 수에 따라
  rank: n => 'FEDCBAS'[Math.min(6, Math.floor(n / 4))],
  endHint: {
    1: 'A 갈림길 · 높은 호감 · 일본어 고백 · 이해도 80%·명령 60% 이상',
    2: '높은 호감 · 일본어 고백', 3: '높은 호감 · 한국어로 대답', 4: '높은 호감 · 마음을 숨김',
    5: '낮은 호감 · 일본어로 대답', 6: '낮은 호감 · 한국어로 대답', 7: '낮은 호감 · 마음을 숨김',
    8: 'B 갈림길 · 높은 호감 · 일본어 고백', 9: 'B 갈림길 · 높은 호감 · 한국어로 대답',
    10: 'B 갈림길 · 마음을 숨기거나 호감이 낮음', 11: 'B 갈림길 · 낮은 호감',
  },
  // 특별 결말 (진 엔딩보다 먼저 본다). ctx = { R, hi, pct, sp, others, allHi, r }
  special(st, c) {
    if (c.r('dream') < 0.03) return 'E_X6';                                                              // 전부 테스트 빌드?
    if (c.hi && c.allHi && c.r('harem') < 0.6) return 'E_X1';                                            // 파티 전원의 청혼
    if (!c.hi && st.fin === 'r' && st.fl.guild >= 18 && c.r('guild') < 0.7) return 'E_X5';               // 길드 마스터
    if (!c.hi && c.pct >= 0.9 && st.fl.pochi >= 12 && c.r('pochi') < 0.7) return 'E_X3';                 // 드래곤 라이더
    if (!c.hi && st.fin === 'l' && st.fl.food >= 12 && c.r('food') < 0.7) return 'E_X4';                 // 던전 앞 식당
    if (!c.hi && st.fin === 'r' && (c.pct < 0.6 || c.sp < 0.4) && c.r('home') < 0.6) return 'E_X2';     // 버그 수정 완료, 서울로
    return null;
  },
};
// 첫 실행 오프닝 (메뉴에서 다시 보기). 장면: bg 배경, cast 인물, cap 한국어 자막, jp 일본어 대사(jp|뜻), title 큰 제목, ms 길이, fx 움직임(zoom·panL·panR·shake·fade)
window.OPENING = [
  { bg: 'office', cast: [['me', 'n']], cap: '서울, 새벽 2시. 게임 회사 QA 테스터 {N}(26살)은 오늘도 야근 중.', ms: 4200, fx: 'zoom' },
  { bg: 'office', cast: [['tv', 'a']], jp: '言葉[ことば]の 力[ちから]を 持[も]つ 者[もの]よ…|말의 힘을 가진 자여…', cap: '테스트하던 일본 RPG 화면이 갑자기 말을 건다.', ms: 4600, fx: 'shake' },
  { bg: 'shock', cast: [['me', 'o']], jp: 'ピカッ！|번쩍!', cap: '모니터에서 쏟아진 빛.', ms: 2400, fx: 'zoom' },
  { bg: 'town', cast: [['P', 'h'], ['me', 'o']], cap: '눈을 떠 보니 모험자의 도시 루네. 들리는 말은 전부 일본어.', ms: 4200, fx: 'panR' },
  { bg: 'town', cast: [['me', 'o']], fx: 'zoom', mk: 'h', mkJp: 'やっほー！マルコだよ。', mkSay: '안녕, 나는 안내 요정 마루코짱! 여기는 모험자의 도시 루네. 말 한 마디가 힘이 되는 곳이야!', ms: 4200 },
  { bg: 'dungeon', cast: [['H', 'a'], ['T', 'n'], ['N', 'c']], jp: '君[きみ]の 声[こえ]で 命令[めいれい]して くれ！|네 목소리로 명령해 줘!', cap: '용사 파티는 그녀의 "말"이 있어야 힘을 낸다.', ms: 4800, fx: 'panL' },
  { bg: 'dark', cast: [['K', 'c'], ['O', 'a']], jp: 'この 世界[せかい]の 言葉[ことば]は いただく。|이 세계의 말은 내가 가져가겠다.', cap: '미궁의 주인, 그리고 말을 먹는 그림자.', ms: 4800, fx: 'fade' },
  { bg: 'sparkle', cast: [], fx: 'zoom', mk: 'n', mkSay: '일본어 한 마디가 곧 명령! 뜻을 맞히고, 대답을 골라 봐.', ms: 3800 },
  { bg: 'sparkle', cast: [['mg', 'h']], fx: 'zoom', mk: 'w', mkSay: '대답에 따라 이야기가 갈라져. 결말은 50개! 몇 개나 모을까?', ms: 3600 },
  { bg: 'dungeon', cast: [['mg', 'h']], title: '코토바 퀘스트', jp: 'いくぞ！|가자!', cap: '일본어 한 마디가 곧 명령이다.', ms: 4600, fx: 'zoom' },
];
