// 4편 "우주도 통해" 설정: 인물, 루트 글자, 플래그, 색, 결말 규칙, 오프닝 장면.
// 엔진(book.js, app.js, opening.js, art.js)은 시리즈 공통이고, 편마다 바뀌는 것은 이 파일과 i18n.js, theme.css, src/story/ 뿐이다.
window.CONF = {
  id: 'uchu',
  // 공략 인물 4명의 코드 = 루트 글자 (장 키 C5, C6, C7A, C7B, C8 / 결말 E_C1~E_C11). X는 특별 결말(E_X1~E_X6)이 쓰므로 루트 글자로 쓰지 않는다.
  li: ['C', 'E', 'D', 'Z'],
  // 대답 효과로 쌓는 숨은 수치 (특별 결말 조건): food 우주 요리, ai 코토하와의 우정, star 제로와의 별 이야기
  flags: ['food', 'ai', 'star'],
  heart: { C: '#7a9af0', E: '#ffa04a', D: '#5ad8a8', Z: '#7ad8ff' },
  chars: {
    me: { hair: 'pony', hc: '#2b1d1a', oc: '#e8eef8', ac: '#2f6bd8', eye: '#4a2b1a', acc: 'patch', big: 0, name: '나' },
    mg: { hair: 'pony', hc: '#2b1d1a', oc: '#ffffff', ac: '#ff8a3a', eye: '#4a2b1a', acc: 'helmet', big: 0, name: '나' },
    C: { hair: 'king', hc: '#1a1a22', oc: '#1f2a4a', ac: '#ffd700', eye: '#3a3a6a', acc: 'captain', big: 2, name: '카미시로 진 선장' },
    E: { hair: 'spiky', hc: '#ff7a2a', oc: '#ff9a3a', ac: '#5a3a1a', eye: '#7a3a1a', acc: 'goggles', big: 1, name: '히비키' },
    D: { hair: 'priest', hc: '#3f7f6f', oc: '#eaf6f2', ac: '#7ad0b0', eye: '#2f6a5a', acc: 'stetho', big: 1, name: '미나세 스이' },
    Z: { hair: 'idol', hc: '#cfd6e6', oc: '#2a2a3a', ac: '#3ad0ff', eye: '#3ad0ff', acc: 'visor', big: 2, name: '제로' },
    N: { orb: 1, name: '코토하' },
    P: { robot: 1, name: '폰타' },
    O: { hair: 'bob', hc: '#9a9a9a', oc: '#2f6bd8', ac: '#ffffff', eye: '#3a2a1a', acc: 'headset', big: 0, name: '관제관 하나' },
    V: { hair: 'short', hc: '#5a4a3a', oc: '#3a7a9a', ac: '#ffffff', eye: '#3a2a1a', acc: 'patch', big: 1, name: '카모메 승무원' },
    W: { hair: 'short', hc: '#4a3a2a', oc: '#7a8aa8', ac: '#ffffff', eye: '#3a2a1a', acc: '', big: 1, name: '승무원' },
  },
  icon: { bg: 'space', code: 'mg', emo: 'h' },
  hero: { bg: 'bridge', cast: [['E', 'h'], ['C', 'c'], ['mg', 'h'], ['D', 'n'], ['Z', 'c']] },
  // 도전 쪽(!s) 카드 위에서 도는 그림: 레이더
  ring: `<svg class="ring" viewBox="-60 -60 120 120"><circle r="52" fill="#0a2a3a" stroke="#7affc8" stroke-width="3"/><circle r="34" fill="none" stroke="#7affc855" stroke-width="2"/><circle r="16" fill="none" stroke="#7affc855" stroke-width="2"/><path d="M0,0 L0,-52 A52,52 0 0 1 45,-26 Z" fill="#7affc855"/><circle cx="22" cy="-30" r="5" fill="#ffd36b"/></svg>`,
  // 결말 문턱값: 루트 인물 호감이 hi 이상이면 '높은 호감'. tests/validate.mjs 30000 --hi 로 분포(중앙값)를 보고 정했다.
  hi: { C: 57, E: 59, D: 54, Z: 52 }, hiCommon: 8,
  trueEnd: { pct: 0.8, sp: 0.6 },
  hint: {
    1: 'A 갈림길 · 높은 호감 · 일본어 고백 · 이해도 80%·명령 60% 이상',
    2: '높은 호감 · 일본어 고백', 3: '높은 호감 · 한국어로 대답', 4: '높은 호감 · 마음을 숨김',
    5: '낮은 호감 · 일본어로 대답', 6: '낮은 호감 · 한국어로 대답', 7: '낮은 호감 · 마음을 숨김',
    8: 'B 갈림길 · 높은 호감 · 일본어 고백', 9: 'B 갈림길 · 높은 호감 · 한국어로 대답',
    10: 'B 갈림길 · 마음을 숨기거나 호감이 낮음', 11: 'B 갈림길 · 낮은 호감',
  },
  specials: [
    { id: 'E_X6', chance: 0.03, salt: 'dream' },
    { id: 'E_X1', hi: true, allHi: true, chance: 0.6, salt: 'harem' },
    { id: 'E_X5', hi: false, fin: 'r', flag: ['star', 4], chance: 0.7 },
    { id: 'E_X3', hi: false, pctMin: 0.9, flag: ['ai', 7], chance: 0.7 },
    { id: 'E_X4', hi: false, fin: 'l', flag: ['food', 6], chance: 0.7 },
    { id: 'E_X2', hi: false, fin: 'r', weak: [0.6, 0.4], chance: 0.6 },
  ],
  opening: [
    { bg: 'space', cast: [], fx: 'panR', nar: '가까운 미래. 한국의 신입 우주 엔지니어 {N}은 연수 셔틀에 올랐다.', t: 3800 },
    { bg: 'cryo', cast: [['me', 'o']], mode: 'close', fx: 'flash', nar: '냉동 수면에서 깨어 보니… 처음 보는 정거장?!', t: 3200 },
    { bg: 'corridor', cast: [['me', 'o']], fx: 'zoom', mk: 'h', mkJp: 'やっほー！マルコだよ。', mkSay: '안녕, 나는 안내 요정 마루코짱! 여기는 우주 정거장. 승무원 말은 전부 일본어야!', t: 4200 },
    { bg: 'corridor', cast: [['N', 'h']], mode: 'close', fx: 'zoom', who: 'N', jp: 'おはようございます。わたしは コトハ。', ko: '좋은 아침입니다. 저는 코토하.', t: 3800 },
    { bg: 'bridge', cast: [['C', 'c']], mode: 'close', fx: 'zoom', who: 'C', jp: 'きみは だれだ。', ko: '너는 누구냐.', t: 3200 },
    { bg: 'engine', cast: [['E', 'h']], mode: 'close', fx: 'shake', who: 'E', jp: 'よろしく！工具[こうぐ]、とって！', ko: '잘 부탁해! 공구, 집어 줘!', t: 3500 },
    { bg: 'medbay', cast: [['D', 'n']], mode: 'close', fx: 'panL', who: 'D', jp: 'だいじょうぶ？ゆっくり いきを して。', ko: '괜찮아? 천천히 숨 쉬어.', t: 3800 },
    { bg: 'space', cast: [['Z', 's']], mode: 'close', fx: 'panR', who: 'Z', jp: '…ぼくは、だれだ？', ko: '…나는, 누구지?', t: 3300 },
    { bg: 'alarm', cast: [['P', 'o']], mode: 'close', fx: 'shake', who: 'P', jp: 'きけん！きけん！', ko: '위험! 위험!', t: 3000 },
    { bg: 'earth', cast: [['mg', 'h']], mode: 'close', fx: 'zoom', nar: '말은 몰라도, 명령은 통한다!', t: 3200 },
    { bg: 'sparkle', cast: [], fx: 'zoom', mk: 'n', mkSay: '승무원 말을 듣고 먼저 뜻을 맞혀 봐. 그다음 대답을 고르면 돼!', t: 3800 },
    { bg: 'sparkle', cast: [['mg', 'h']], fx: 'zoom', mk: 'w', mkSay: '대답에 따라 이야기가 갈라져. 결말은 50개! 몇 개나 모을까?', t: 3600 },
  ],
  openingTitle: { bg: 'space', cast: [['E', 'h'], ['C', 'c'], ['mg', 'h'], ['D', 'n'], ['Z', 'c']] },
};
