// 게임마다 다른 것: 화면 문구, 인물, 루트·결말 규칙, 오프닝. (엔진 파일 art.js·book.js·app.js·opening.js는 시리즈 공통)
window.UI = {
  title: '코토노하 신사', sub: '신님의 소원을 들어드립니다 · 일본어 만화 게임',
  name: '주인공 이름', newGame: '처음부터', cont: '이어하기', chapters: '계절 선택', album: '엔딩 앨범', vocab: '단어장', settings: '설정', back: '돌아가기', opening: '오프닝 보기',
  quizQ: '이 일본어는 무슨 뜻일까?', replyQ: '뭐라고 대답할까?', right: '정답!', wrong: '아니야, 다시 생각해 보자', hint: '힌트',
  words: '오늘의 일본어', next: '다음 페이지 ▶', page: '쪽', ending: '엔딩', toTitle: '처음 화면으로', toAlbum: '앨범 보기', locked: '아직 못 본 결말',
  learn: '일본어 이해도', magic: '들어준 소원', textSize: '글자 크기', ttsRate: '읽어주기 속도', furi: '후리가나(읽는 법)', on: '보이기', off: '숨기기',
  reset: '모든 기록 지우기', resetQ: '정말 지울까요? 엔딩 앨범과 단어장도 지워져요.',
  noTts: '이 기기에는 일본어 음성이 없어요 (설정 > 텍스트 음성 변환에서 일본어를 받을 수 있어요)', noSave: '저장된 이야기가 없어요', menu: '메뉴', quit: '게임 끄기', close: '닫기',
  // 소원(!w)
  wishQ: '⛩ 소원을 들어드리자! 부탁을 듣고 알맞은 것을 건네요', wishOk: '소원 성취! 🌸', wishNg: '앗, 그게 아니었나 봐… 🍂', wishAns: '원하던 것은',
  spellQ: '✨ 주문!', spellOk: '성공! ✨', spellNg: '실패… 💦', spellAns: '정답은',
  credits: '그림·이야기·인물·신사·신들은 모두 창작이에요. 일본어 문장은 Claude가 쓴 것으로 원어민 검수 전이에요. 글꼴: Noto Sans JP (SIL OFL 1.1).',
  defName: '하나', played: '본 페이지', skip: '건너뛰기 ▶▶', tapNext: '화면을 누르면 다음 장면',
};
// 반응 말풍선: [일본어, 한국어 뜻, 표정]
window.REACT = {
  like: ['いいね！', '좋아!', 'h'], happy: ['あはは！', '하하하!', 'h'], blush: ['え…えっ？！', '어… 어?!', 'b'], what: ['え？', '응?', 'o'],
  shock: ['なんだって？！', '뭐라고?!', 'o'], sad: ['そう…', '그래…', 's'], laugh: ['ぷはは！', '푸하하!', 'h'], hmph: ['ふん。', '흥.', 'c'],
  thanks: ['ありがとう。', '고마워.', 'h'], angry: ['むむむ！', '으으으!', 'a'], wow: ['わあ！', '우와!', 'o'], cry: ['うう…', '흑흑…', 'cry'],
  ok: ['わかった。', '알았어.', 'n'], cute: ['かわいい…', '귀여워…', 'b'], no: ['だめ！', '안 돼!', 'a'], hm: ['うーん…？', '음…?', 'n'],
  cool: ['やるな。', '제법인걸.', 'c'], sorry: ['ごめん…', '미안…', 's'], pound: ['ドキドキ…', '두근두근…', 'b'], yes: ['はい！', '네!', 'h'],
  good: ['すごい！', '대단해!', 'o'], hungry: ['おなか すいた…', '배고파…', 's'], calm: ['ふふ。', '후후.', 'h'], grateful: ['かたじけない。', '고맙구나.', 'h'],
};
// 인물: hair 모양, hc 머리색, oc 옷색, ac 포인트색, eye 눈동자색, acc 장식(쉼표로 여럿), big 체격. 신사·신·인물 모두 창작. 주요 인물은 모두 성인.
window.CAST = {
  me: { hair: 'long', hc: '#2b1d1a', oc: '#7ab07a', ac: '#ffffff', eye: '#4a2b1a', acc: 'flower', big: 0, name: '나' },
  mg: { hair: 'long', hc: '#2b1d1a', oc: '#ffffff', ac: '#e03a3a', eye: '#4a2b1a', acc: 'miko,hairpin', big: 0, name: '나' },
  S: { hair: 'long', hc: '#e8ecf6', oc: '#ffffff', ac: '#c9a24a', eye: '#c9a24a', acc: 'foxears', big: 1, name: '백여우 신 시로가네' },
  I: { hair: 'short', hc: '#1c1c28', oc: '#ffffff', ac: '#7ab8c8', eye: '#3a4a5a', acc: 'robe', big: 1, name: '이츠키' },
  A: { hair: 'priest', hc: '#5a8ad8', oc: '#3a5a8a', ac: '#9fd8ff', eye: '#5a8ad8', acc: 'umbrella', big: 1, name: '비의 신 아마네' },
  T: { hair: 'spiky', hc: '#2a1a1a', oc: '#3a3a3a', ac: '#c02a2a', eye: '#c08a2a', acc: 'tengu', big: 2, name: '바람의 텐구 츠무지' },
  C: { hair: 'bun', hc: '#bbbbbb', oc: '#ffffff', ac: '#e03a3a', eye: '#4a3020', acc: 'miko', big: 0, name: '치요 할머니' },
  N: { hair: 'hood', hc: '#cfd8e8', oc: '#8a96b0', ac: '#ffffff', eye: '#9fd8ff', acc: '', big: 1, name: '이름 없는 신 나나시' },
  G: { hair: 'bowl', hc: '#5a3a1a', oc: '#d8a830', ac: '#7ab06a', eye: '#5a3a1a', acc: 'rice', big: 3, name: '벼의 신 타와라' },
  H: { hair: 'pony', hc: '#ff7a3a', oc: '#ffb070', ac: '#ffd36b', eye: '#c0502a', acc: 'flame', big: 0, name: '불꽃 요정 히바나' },
  W: { hair: 'short', hc: '#8a8a8a', oc: '#a87a4a', ac: '#ffffff', eye: '#4a3a2a', acc: '', big: 1, name: '마을 사람' },
  P: { tanuki: 1, name: '퐁' },
};
window.CFG = {
  key: 'kotonoha', jpFont: 'Kotonoha JP',
  LI: ['S', 'I', 'A', 'T'],
  heart: { S: '#ffd36b', I: '#7ab8c8', A: '#7fb8ff', T: '#ff7a6a' },
  flags: ['food', 'pon', 'kami'],
  hi: { S: 48, I: 52, A: 47, T: 46 }, hiCommon: 8,
  heroCast: [['I', 'n'], ['S', 'h'], ['mg', 'h'], ['A', 'n'], ['T', 'h']], heroBg: 'torii',
  rank: null,
  endHint: {
    1: 'A 갈림길 · 높은 호감 · 일본어 고백 · 이해도 80%·소원 60% 이상',
    2: '높은 호감 · 일본어 고백', 3: '높은 호감 · 한국어로 대답', 4: '높은 호감 · 마음을 숨김',
    5: '낮은 호감 · 일본어로 대답', 6: '낮은 호감 · 한국어로 대답', 7: '낮은 호감 · 마음을 숨김',
    8: 'B 갈림길 · 높은 호감 · 일본어 고백', 9: 'B 갈림길 · 높은 호감 · 한국어로 대답',
    10: 'B 갈림길 · 마음을 숨기거나 호감이 낮음', 11: 'B 갈림길 · 낮은 호감',
  },
  // 특별 결말 (진 엔딩보다 먼저 본다). ctx = { R, hi, pct, sp, others, allHi, r }
  special(st, c) {
    if (c.r('dream') < 0.03) return 'E_X6';                                                              // 전부 낮잠 꿈?
    if (c.hi && c.allHi && c.r('harem') < 0.6) return 'E_X1';                                            // 신들의 혼례 대소동
    if (!c.hi && st.fin === 'r' && st.fl.kami >= 15 && c.r('kami') < 0.7) return 'E_X5';                 // 신님 통역 사무소
    if (!c.hi && c.pct >= 0.9 && st.fl.pon >= 12 && c.r('pon') < 0.7) return 'E_X3';                     // 퐁과 찻집
    if (!c.hi && st.fin === 'l' && st.fl.food >= 9 && c.r('food') < 0.7) return 'E_X4';                 // 신사 앞 과자 가게
    if (!c.hi && st.fin === 'r' && (c.pct < 0.6 || c.sp < 0.4) && c.r('home') < 0.6) return 'E_X2';     // 안개 문 너머 서울로
    return null;
  },
};
// 첫 실행 오프닝 (메뉴에서 다시 보기). 장면: bg 배경, cast 인물, cap 한국어 자막, jp 일본어 대사(jp|뜻), title 큰 제목, ms 길이, fx 움직임(zoom·panL·panR·shake·fade)
window.OPENING = [
  { bg: 'mountain', cast: [['me', 'n']], cap: '봄, 혼자 떠난 산행. 일러스트레이터 {N}(24살)은 스케치북을 들고 안개 낀 산길을 오른다.', ms: 4600, fx: 'panR' },
  { bg: 'mist', cast: [['P', 'h']], jp: 'こっち、こっち！|이쪽, 이쪽!', cap: '안개 속에서 잎사귀를 머리에 얹은 너구리가 손짓한다.', ms: 4200, fx: 'zoom' },
  { bg: 'torii', cast: [], cap: '붉은 문을 지나자, 들리는 말이 모두 일본어로 바뀌었다.', ms: 3800, fx: 'fade' },
  { bg: 'torii', cast: [['me', 'o']], fx: 'zoom', mk: 'h', mkJp: 'やっほー！マルコだよ。', mkSay: '안녕, 나는 안내 요정 마루코짱! 여기는 신들이 찾아오는 신사 마을. 소원도 일본어로 들어야 해!', ms: 4200 },
  { bg: 'shrine', cast: [['S', 'c'], ['I', 'n']], jp: 'ようこそ、言[こと]の葉[は]神社[じんじゃ]へ。|어서 와요, 코토노하 신사에.', cap: '신들이 찾아오는 마을의 작은 신사.', ms: 4800, fx: 'panL' },
  { bg: 'rainshrine', cast: [['A', 's'], ['T', 'h']], jp: '願[ねが]いを 聞[き]いて くれる？|소원을 들어줄래?', cap: '신님들의 부탁을 알아들어야 소원을 들어드릴 수 있다.', ms: 4800, fx: 'panR' },
  { bg: 'snowshrine', cast: [['N', 's']], jp: 'わたしの 名前[なまえ]は… どこ？|내 이름은… 어디 있지?', cap: '그리고 겨울, 이름을 잃은 신이 찾아온다.', ms: 4600, fx: 'fade' },
  { bg: 'sparkle', cast: [], fx: 'zoom', mk: 'n', mkSay: '신님 말을 듣고 먼저 뜻을 맞혀 봐. 그다음 대답을 고르면 돼!', ms: 3800 },
  { bg: 'sparkle', cast: [['mg', 'h']], fx: 'zoom', mk: 'w', mkSay: '대답에 따라 이야기가 갈라져. 결말은 50개! 몇 개나 모을까?', ms: 3600 },
  { bg: 'torii', cast: [['mg', 'h']], title: '코토노하 신사', jp: 'がんばります！|열심히 할게요!', cap: '견습 무녀의 사계절이 시작된다.', ms: 4600, fx: 'zoom' },
];
