// 3편 "추리는 통해" 설정: 인물, 루트 글자, 플래그, 색, 결말 규칙, 오프닝 장면.
// 엔진(book.js, app.js, opening.js, art.js)은 시리즈 공통이고, 편마다 바뀌는 것은 이 파일과 i18n.js, theme.css, src/story/ 뿐이다.
window.CONF = {
  id: 'suiri',
  // 공략 인물 4명의 코드 = 루트 글자 (장 키 S5, S6, S7A, S7B, S8 / 결말 E_S1~E_S11)
  li: ['S', 'T', 'Y', 'K'],
  // 대답 효과로 쌓는 숨은 수치 (특별 결말 조건)
  flags: ['cafe', 'neko', 'crow'],
  heart: { S: '#7f9cf0', T: '#ff8a6a', Y: '#ffc24a', K: '#b98cff' },
  // 등장인물 (그림은 art.js). hair: long priest idol spiky prince short bowl king hood pony bob messy / acc: art.js의 acc() 참고
  chars: {
    me: { hair: 'long', hc: '#2b1d1a', oc: '#7a9ad8', ac: '#ffffff', eye: '#4a2b1a', acc: 'flower', big: 0, name: '나' },
    mg: { hair: 'long', hc: '#2b1d1a', oc: '#c9a46a', ac: '#8a5a2a', eye: '#4a2b1a', acc: 'loupe', big: 0, name: '나' },
    S: { hair: 'priest', hc: '#23304a', oc: '#2f3b56', ac: '#c8d2e8', eye: '#3a4a7a', acc: 'glasses', big: 1, name: '시노노메 소우' },
    T: { hair: 'spiky', hc: '#3a2a20', oc: '#4a4a56', ac: '#d8d8e0', eye: '#5a3a1a', acc: 'badge', big: 2, name: '다치바나 다이고' },
    Y: { hair: 'messy', hc: '#c8904a', oc: '#ffa84a', ac: '#ffffff', eye: '#7a4a1a', acc: 'camera', big: 1, name: '유즈키 하루' },
    K: { hair: 'idol', hc: '#15151f', oc: '#2a2236', ac: '#9b5cff', eye: '#6a4ab0', acc: 'feather', big: 1, name: '쿠로사키 레이' },
    Q: { hair: 'hood', hc: '#111118', oc: '#1a1020', ac: '#9b5cff', eye: '#b98cff', acc: 'mask', big: 1, name: '괴도 크로우' },
    N: { cat: 1, name: '미케' },
    M: { hair: 'short', hc: '#9a9a9a', oc: '#f4ead8', ac: '#5a3a2a', eye: '#4a3a2a', acc: 'mustache', big: 1, name: '마스터' },
    P: { hair: 'bob', hc: '#e8e8e8', oc: '#7a4a6a', ac: '#ffd36b', eye: '#3a2a1a', acc: 'glasses', big: 0, name: '하야마 교수' },
    G: { hair: 'short', hc: '#6a3a2a', oc: '#d85a5a', ac: '#ffffff', eye: '#4a2a1a', acc: '', big: 0, name: '고토' },
    O: { hair: 'king', hc: '#eeeeee', oc: '#6a5a4a', ac: '#c9a24a', eye: '#4a3a2a', acc: 'beard', big: 1, name: '오카무라 할아버지' },
    E: { hair: 'king', hc: '#444444', oc: '#5a5a66', ac: '#c8c8d0', eye: '#3a3a3a', acc: 'glasses', big: 1, name: '에다 편집장' },
    F: { hair: 'bob', hc: '#8a3a5a', oc: '#3a3a5a', ac: '#ff8aa8', eye: '#5a2a3a', acc: '', big: 0, name: '후지사와' },
    W: { hair: 'short', hc: '#5a4a3a', oc: '#7a8aa8', ac: '#ffffff', eye: '#4a3a2a', acc: '', big: 1, name: '학생' },
  },
  icon: { bg: 'clock', code: 'mg', emo: 'h' },
  hero: { bg: 'clubroom', cast: [['T', 'c'], ['S', 'n'], ['mg', 'h'], ['Y', 'h'], ['K', 'c']] },
  // 도전 쪽(!s) 카드 위에서 도는 그림: 돋보기
  ring: `<svg class="ring" viewBox="-60 -60 120 120"><circle cx="-8" cy="-8" r="34" fill="#cfefff44" stroke="#ffd36b" stroke-width="7"/><path d="M16,16 L46,46" stroke="#ffd36b" stroke-width="12" stroke-linecap="round"/><path d="M-26,-20 q8,-14 24,-14" stroke="#fff" stroke-width="4" fill="none"/></svg>`,
  // 결말 문턱값: 루트 인물 호감이 hi 이상이면 '높은 호감'. tests/validate.mjs 30000 --hi 로 분포를 보고 정했다.
  hi: { S: 53, T: 48, Y: 52, K: 42 }, hiCommon: 8,
  trueEnd: { pct: 0.8, sp: 0.6 },
  // 결말 1~11 힌트 (뜻은 시리즈 공통, book.js routeEnd 참고)
  hint: {
    1: 'A 갈림길 · 높은 호감 · 일본어 고백 · 이해도 80%·추리 60% 이상',
    2: '높은 호감 · 일본어 고백', 3: '높은 호감 · 한국어로 대답', 4: '높은 호감 · 마음을 숨김',
    5: '낮은 호감 · 일본어로 대답', 6: '낮은 호감 · 한국어로 대답', 7: '낮은 호감 · 마음을 숨김',
    8: 'B 갈림길 · 높은 호감 · 일본어 고백', 9: 'B 갈림길 · 높은 호감 · 한국어로 대답',
    10: 'B 갈림길 · 마음을 숨기거나 호감이 낮음', 11: 'B 갈림길 · 낮은 호감',
  },
  // 특별 결말: 위에서부터 차례로 맞춰 보고 처음 맞는 것. hi(루트 호감 높음/낮음), allHi(다른 셋도 hiCommon 이상), fin(k 일본어/l 한국어/r 숨김),
  // flag:[이름, 최소], pctMin(뜻 맞추기 첫 시도 정답률), weak:[정답률 미만, 도전 성공률 미만] 중 하나, chance(확률), salt(난수 이름)
  specials: [
    { id: 'E_X6', chance: 0.03, salt: 'dream' },
    { id: 'E_X1', hi: true, allHi: true, chance: 0.6, salt: 'harem' },
    { id: 'E_X5', hi: false, fin: 'r', flag: ['crow', 4], chance: 0.7 },
    { id: 'E_X3', hi: false, pctMin: 0.9, flag: ['neko', 7], chance: 0.7 },
    { id: 'E_X4', hi: false, fin: 'l', flag: ['cafe', 6], chance: 0.7 },
    { id: 'E_X2', hi: false, fin: 'r', weak: [0.6, 0.4], chance: 0.6 },
  ],
  // 첫 실행 오프닝 (opening.js). 일본어는 한자[읽는 법].
  opening: [
    { bg: 'station', cast: [['me', 'o']], fx: 'panR', nar: '서울의 대학원생 {N}, 교환 유학으로 일본의 호시미 대학에 도착!', t: 3800 },
    { bg: 'campus', cast: [['me', 'o']], mode: 'close', fx: 'shake', nar: '…그런데 일본어를 하나도 모른다!', t: 3000 },
    { bg: 'campus', cast: [['me', 'o']], fx: 'zoom', mk: 'h', mkJp: 'やっほー！マルコだよ。', mkSay: '안녕, 나는 안내 요정 마루코짱! 여기는 호시미 대학. 수수께끼도 단서도 전부 일본어야!', t: 4200 },
    { bg: 'campus', cast: [['N', 'h'], ['me', 'o']], fx: 'zoom', who: 'N', jp: 'にゃーん！', ko: '냐앙! (지도를 물고 달아난다)', t: 3200 },
    { bg: 'clubroom', cast: [['S', 'c']], mode: 'close', fx: 'zoom', who: 'S', jp: 'ようこそ、ミステリー研究会[けんきゅうかい]へ。', ko: '미스터리 연구회에 잘 왔어.', t: 3800 },
    { bg: 'clubroom', cast: [['Y', 'h']], mode: 'close', fx: 'panL', who: 'Y', jp: 'はじめまして！写真[しゃしん]、とって いい？', ko: '처음 뵙겠습니다! 사진 찍어도 돼?', t: 3600 },
    { bg: 'crime', cast: [['T', 'a']], mode: 'close', fx: 'shake', who: 'T', jp: '事件[じけん]だ！', ko: '사건이다!', t: 3000 },
    { bg: 'library', cast: [['K', 'c']], mode: 'close', fx: 'panR', who: 'K', jp: 'しずかに。ここは 図書館[としょかん]です。', ko: '조용히. 여기는 도서관입니다.', t: 3800 },
    { bg: 'clock', cast: [['Q', 'c']], mode: 'close', fx: 'flash', who: 'Q', jp: '星[ほし]は いただく。', ko: '별은 내가 가져가겠다.', t: 3400 },
    { bg: 'clubroom', cast: [['mg', 'h']], mode: 'close', fx: 'zoom', nar: '말은 몰라도, 단서는 보인다!', t: 3200 },
    { bg: 'sparkle', cast: [], fx: 'zoom', mk: 'n', mkSay: '일본어 한 마디도 단서야. 뜻을 추리하고, 대답을 골라 봐!', t: 3800 },
    { bg: 'sparkle', cast: [['mg', 'h']], fx: 'zoom', mk: 'w', mkSay: '대답에 따라 이야기가 갈라져. 결말은 50개! 몇 개나 모을까?', t: 3600 },
  ],
  openingTitle: { bg: 'clubroom', cast: [['T', 'c'], ['S', 'n'], ['mg', 'h'], ['Y', 'h'], ['K', 'c']] },
};
