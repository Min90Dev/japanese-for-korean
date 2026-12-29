// 이 게임만의 설정: 저장 키, 플래그 이름, 하트 색, 첫 화면 그림, 인물 표. (엔진 파일 app.js·book.js·art.js는 게임마다 같다)
// 플래그 순서는 정해져 있다: [0] 가게 솜씨(→ 가게를 물려받는 결말) [1] 마스코트와의 정(→ 통역사 결말) [2] 악당과의 인연(→ 화해 결말)
window.GAME = {
  id: 'edo', key: 'ssumtong-ja-edo.v1', mkey: 'ssumtong-ja-edo.meta.v1',
  flags: ['tea', 'mike', 'kuro'],
  chal: '접객',
  hc: { A: '#7fb8e6', K: '#c8d0dc', R: '#ff9ab8', Z: '#ff8a5a' },
  hi: { route: { A: 40, K: 43, R: 43, Z: 46 }, common: 7 }, // 루트별 호감 중앙값 (node tests/validate.mjs 30000 --hi)
  tbg: 'radial-gradient(circle at 50% 20%,#ffd0b8,#d86a6a 55%,#3a1a2a)',
  hero: { bg: 'chaya', cast: [['K', 'c'], ['A', 'h'], ['mg', 'h'], ['R', 'n'], ['Z', 'h']] },
  // hair: 모양, hc: 머리색, oc: 옷색, ac: 띠·포인트색, eye: 눈동자색, acc: 장식, big: 체격(0~2), kimono: 기모노, inner: 깃 색, pat: 무늬 색, skin: 피부색
  C: {
    me: { hair: 'long', hc: '#2b1d1a', oc: '#7ab8ff', ac: '#ffffff', eye: '#4a2b1a', acc: 'flower', big: 0, name: '나' },
    mg: { hair: 'updo', hc: '#2b1d1a', kimono: 1, oc: '#f4a0b8', ac: '#d8303a', pat: '#ffffff', eye: '#4a2b1a', acc: 'kanzashi', big: 0, name: '나' },
    A: { hair: 'mage', hc: '#2a1a1a', kimono: 1, oc: '#2f4f8f', ac: '#c9a24a', inner: '#e8e0ff', eye: '#3a2a6a', acc: 'fan', big: 1, name: '세이주로' },
    K: { hair: 'ronin', hc: '#1a1a22', kimono: 1, oc: '#4a4a56', ac: '#2a2a2a', inner: '#9a9aa8', eye: '#3a2a1a', acc: 'katana', big: 2, name: '구로' },
    R: { hair: 'priest', hc: '#1a1020', kimono: 1, oc: '#f4f0f8', ac: '#b03a6a', pat: '#b03a6a', inner: '#ffd8e8', eye: '#6a2a4a', acc: 'kumadori', big: 1, name: '유키노조' },
    Z: { hair: 'spiky', hc: '#3a2418', kimono: 1, oc: '#1a2a5a', ac: '#d8303a', inner: '#d8303a', eye: '#5a2a1a', acc: 'tenugui', big: 2, skin: '#f8d4b4', name: '다쓰' },
    T: { hair: 'updo', hc: '#6a5a5a', kimono: 1, oc: '#6a3a5a', ac: '#e8d0a0', eye: '#4a3020', acc: 'kanzashi', big: 1, name: '오우메 아주머니' },
    Q: { hair: 'updo', hc: '#3a2418', kimono: 1, oc: '#ffb84a', ac: '#3a7a4a', pat: '#ffffff', eye: '#4a2a1a', acc: 'kanzashi', big: 0, name: '오코토' },
    G: { hair: 'mage', hc: '#6a6a6a', kimono: 1, oc: '#3a1a3a', ac: '#c9a24a', inner: '#c9a24a', eye: '#8a6a00', acc: '', big: 2, name: '구로다야' },
    V: { hair: 'ronin', hc: '#3a3a3a', kimono: 1, oc: '#5a4a3a', ac: '#2a2a2a', eye: '#3a2a1a', acc: 'scar', big: 2, name: '구로다야 부하' },
    O: { hair: 'mage', hc: '#d0d0d0', kimono: 1, oc: '#6a5a3a', ac: '#2a2a2a', eye: '#3a2a1a', acc: 'beard', big: 1, name: '겐시치 대장' },
    W: { hair: 'short', hc: '#5a4a3a', kimono: 1, oc: '#a87a4a', ac: '#5a3a2a', eye: '#4a3a2a', acc: '', big: 1, name: '마을 사람' },
    tv: { hair: 'short', hc: '#3a2a2a', oc: '#ffffff', ac: '#2f4f8f', eye: '#3a2a2a', acc: 'specs', big: 0, name: '박물관 안내원' },
    M: { cat: 1, calico: 1, name: '미케' },
  },
};
