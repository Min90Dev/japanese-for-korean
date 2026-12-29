// 이 게임만의 설정: 저장 키, 플래그 이름, 하트 색, 첫 화면 그림, 인물 표. (엔진 파일 app.js·book.js·art.js는 게임마다 같다)
// 플래그 순서는 정해져 있다: [0] 료칸 일 솜씨(→ 료칸을 물려받는 결말) [1] 마스코트와의 정(→ 통역사 결말) [2] 악당과의 인연(→ 화해 결말)
window.GAME = {
  id: 'yokai', key: 'ssumtong-ja-yokai.v1', mkey: 'ssumtong-ja-yokai.meta.v1',
  flags: ['yu', 'pon', 'oro'],
  chal: '접객',
  hc: { A: '#f4f0d8', K: '#ff6a6a', R: '#7fd8d8', Z: '#ffb02a' },
  hi: { route: { A: 46, K: 46, R: 48, Z: 48 }, common: 7 }, // 루트별 호감 중앙값 (node tests/validate.mjs 30000 --hi)
  tbg: 'radial-gradient(circle at 50% 20%,#c8e8ff,#6a7ab8 55%,#1a1a3a)',
  hero: { bg: 'onsen', cast: [['K', 'c'], ['A', 'h'], ['mg', 'h'], ['R', 'n'], ['Z', 'h']] },
  // hair: 모양, hc: 머리색, oc: 옷색, ac: 띠·포인트색, eye: 눈동자색, acc: 장식, big: 체격(0~2), kimono: 기모노, inner: 깃 색, pat: 무늬 색, skin: 피부색
  C: {
    me: { hair: 'long', hc: '#4a2a1a', oc: '#ffd36b', ac: '#ffffff', eye: '#4a2b1a', acc: '', big: 0, name: '나' },
    mg: { hair: 'updo', hc: '#4a2a1a', kimono: 1, oc: '#5a7ab8', ac: '#f4d0a0', pat: '#ffffff', eye: '#4a2b1a', acc: 'kanzashi', big: 0, name: '나' },
    A: { hair: 'priest', hc: '#e8eef6', kimono: 1, oc: '#ffffff', ac: '#2a2a3a', inner: '#e0304a', eye: '#d8a030', acc: 'foxears', big: 1, name: '긴' },
    K: { hair: 'ronin', hc: '#1a1a2a', kimono: 1, oc: '#f4f4f0', ac: '#2a2a3a', inner: '#2a2a3a', eye: '#6a2a1a', acc: 'tengu', big: 2, name: '하야테' },
    R: { hair: 'bowl', hc: '#3aa0a0', kimono: 1, oc: '#7fc8d8', ac: '#2a6a7a', inner: '#e8fbff', eye: '#2a6a5a', acc: 'kappa', big: 1, name: '아오' },
    Z: { hair: 'spiky', hc: '#c4382f', kimono: 1, oc: '#2a2a2a', ac: '#ffb02a', inner: '#ffb02a', eye: '#d88a10', acc: 'oni', big: 2, skin: '#f8c8b0', name: '호무라' },
    T: { hair: 'long', hc: '#f4f8ff', kimono: 1, oc: '#bfe0f4', ac: '#5a7ab8', pat: '#ffffff', eye: '#5a9ad8', acc: 'snow', big: 0, skin: '#fbf6fb', name: '유키노 여주인' },
    Q: { hair: 'updo', hc: '#3a1a2a', kimono: 1, oc: '#e8a0c0', ac: '#7a3a5a', pat: '#ffffff', eye: '#5a2a3a', acc: 'kanzashi', big: 0, name: '오란 선배' },
    G: { hair: 'idol', hc: '#1a2a1a', kimono: 1, oc: '#1a1a1a', ac: '#6ab04a', inner: '#6ab04a', eye: '#b8d020', acc: '', big: 2, name: '구로가네' },
    V: { hair: 'short', hc: '#2a3a2a', kimono: 1, oc: '#3a4a3a', ac: '#1a1a1a', eye: '#a8c020', acc: 'scar', big: 2, name: '구로가네 부하' },
    I: { hair: 'idol', hc: '#14141c', kimono: 1, oc: '#1a1a2a', ac: '#8a8aa0', inner: '#d8d8e8', eye: '#9a9ab0', acc: 'specs', big: 1, name: '심사관 가라스마' },
    O: { hair: 'hood', hc: '#8a8a6a', kimono: 1, oc: '#6a8a4a', ac: '#3a4a2a', eye: '#4a3a1a', acc: 'beard', big: 1, name: '산신 할아버지' },
    W: { hair: 'short', hc: '#5a4a3a', kimono: 1, oc: '#c8a87a', ac: '#5a3a2a', eye: '#4a3a2a', acc: '', big: 1, name: '손님' },
    tv: { hair: 'short', hc: '#3a2a2a', oc: '#3a5a8a', ac: '#ffffff', eye: '#3a2a2a', acc: '', big: 1, name: '버스 기사' },
    M: { tanuki: 1, name: '폰타' },
  },
};
