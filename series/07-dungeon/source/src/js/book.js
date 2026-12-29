// 책 묶기: window.STORY(이야기 글을 읽은 데이터)로 쪽·장·결말을 잇고, 결말 고르는 규칙을 둔다.
// 게임마다 다른 값(루트 글자, 호감 문턱, 결말 표, 특별 결말 규칙)은 config.js의 window.CFG에 있다.
(function () {
  const S = window.STORY, CFG = window.CFG;
  const LI = CFG.LI, L = LI.join('');
  const B = window.BOOK = { pages: {}, seq: {}, chap: {}, chName: {}, chNum: {}, chStart: {}, chOrder: [], start: null, routeStart: {}, endList: [], endGroups: [], hi: CFG.hi, hiCommon: CFG.hiCommon, LI };
  const routeFirst = new RegExp('^[' + L + ']5$');
  let last = null, lastKey = null;
  S.chapters.forEach(ch => {
    const key = ch.key, pages = ch.pages;
    B.chName[key] = ch.name; B.chNum[key] = ch.num;
    // 앞 장의 마지막 쪽을 이 장 첫 쪽으로 잇는다 (루트 첫 장, 8장 뒤는 잇지 않음)
    if (last && !B.pages[last].n && !B.pages[last].s && !routeFirst.test(key) && !/8$/.test(lastKey)) B.seq[last] = pages[0].id;
    last = pages[pages.length - 1].id; lastKey = key;
    pages.forEach((p, i) => {
      if (B.pages[p.id]) throw new Error('dup ' + p.id);
      B.pages[p.id] = p; B.chap[p.id] = key;
      if (i < pages.length - 1 && !p.n) B.seq[p.id] = pages[i + 1].id;
      if (p.n) B.seq[p.id] = p.n;
    });
    B.chStart[pages[0].id] = 1; B.chOrder.push(pages[0].id);
    if (!B.start) B.start = pages[0].id;
    const m = key.match(routeFirst); if (m) B.routeStart[key[0]] = pages[0].id;
  });
  // 도전 쪽(마법 주문 !s, 전투 !b, 소원 !w): 실패하면 ID+f 쪽, 성공하면 실패 쪽 다음 쪽으로
  Object.values(B.pages).forEach(p => {
    if (!p.s) return;
    p.s.ng = p.s.ng || p.id + 'f';
    if (!B.pages[p.s.ng]) throw new Error(p.id + ' challenge fail page missing');
    p.s.ok = p.s.ok || B.seq[p.s.ng];
    B.seq[p.id] = p.s.ok;
  });
  B.chName.E = '엔딩';
  const endRe = new RegExp('^E_[' + L + '](\\d+)$');
  S.endGroups.forEach(g => {
    const grp = { name: g.group, ids: [] };
    g.ends.forEach(p => {
      if (B.pages[p.id]) throw new Error('dup ' + p.id);
      const m = p.id.match(endRe);
      if (!p.hint && m) p.hint = CFG.endHint[+m[1]];
      B.pages[p.id] = p; B.chap[p.id] = 'E'; B.chStart[p.id] = 1; B.endList.push(p.id); grp.ids.push(p.id);
    });
    B.endGroups.push(grp);
  });
  // 도전 성공률: 전투는 한 판(!b 줄)마다, 마법·소원은 쪽마다 센다
  B.rate = st => { const n = st.sp.ok + st.sp.ng; return n ? st.sp.ok / n : 0; };
  // 결말 고르기. r(salt)는 플레이마다 고정된 난수.
  B.resolve = function (st, r) {
    const R = st.route, a = st.aff;
    const pct = st.tot ? st.ok / st.tot : 0, sp = B.rate(st);
    const hi = a[R] >= B.hi[R];
    const others = LI.filter(k => k !== R);
    const ctx = { R, hi, pct, sp, others, allHi: others.every(k => a[k] >= B.hiCommon), r };
    const special = CFG.special(st, ctx); if (special) return special;
    if (hi && st.fin === 'k' && pct >= 0.8 && sp >= 0.6 && st.br === 'A') return 'E_' + R + '1';  // 진 엔딩
    const key = `${st.br || 'A'},${st.fin || 'k'},${hi ? 'hi' : 'lo'}`;
    const list = B.routeEnd[key];
    return 'E_' + R + list[Math.floor(r('end' + key) * list.length) % list.length];
  };
  B.routeEnd = {
    'A,k,hi': [2, 2], 'A,l,hi': [3], 'A,r,hi': [4], 'A,k,lo': [5], 'A,l,lo': [6], 'A,r,lo': [7],
    'B,k,hi': [8, 2], 'B,l,hi': [9, 3], 'B,r,hi': [4, 10], 'B,k,lo': [10, 5], 'B,l,lo': [11, 6], 'B,r,lo': [7, 11],
  };
})();
