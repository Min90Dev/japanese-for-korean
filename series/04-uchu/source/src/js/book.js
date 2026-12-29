// 책 묶기: window.STORY(이야기 글을 읽은 데이터)와 window.CONF(편마다 다른 설정)로 쪽·장·결말을 잇고, 결말 고르는 규칙을 둔다.
// 이 파일은 시리즈 공통 엔진이다. 편마다 바뀌는 것은 conf.js에만 둔다.
(function () {
  const S = window.STORY, CF = window.CONF;
  const LI = CF.li, L = LI.join('');
  const B = window.BOOK = { pages: {}, seq: {}, chap: {}, chName: {}, chNum: {}, chStart: {}, chOrder: [], start: null, routeStart: {}, endList: [], endGroups: [], hi: CF.hi, hiCommon: CF.hiCommon, LI };
  const R5 = new RegExp('^([' + L + '])5$'), EN = new RegExp('^E_[' + L + '](\\d+)$');
  let last = null, lastKey = null;
  S.chapters.forEach(ch => {
    const key = ch.key, pages = ch.pages;
    B.chName[key] = ch.name; B.chNum[key] = ch.num;
    // 앞 장의 마지막 쪽을 이 장 첫 쪽으로 잇는다 (루트 첫 장(X5), 8장 뒤는 잇지 않음)
    if (last && !B.pages[last].n && !B.pages[last].s && !R5.test(key) && !/8$/.test(lastKey)) B.seq[last] = pages[0].id;
    last = pages[pages.length - 1].id; lastKey = key;
    pages.forEach((p, i) => {
      if (B.pages[p.id]) throw new Error('dup ' + p.id);
      B.pages[p.id] = p; B.chap[p.id] = key;
      if (i < pages.length - 1 && !p.n) B.seq[p.id] = pages[i + 1].id;
      if (p.n) B.seq[p.id] = p.n;
    });
    B.chStart[pages[0].id] = 1; B.chOrder.push(pages[0].id);
    if (!B.start) B.start = pages[0].id;
    const m = key.match(R5); if (m) B.routeStart[m[1]] = pages[0].id;
  });
  // 도전 쪽(!s): 실패하면 ID+f 쪽, 성공하면 실패 쪽 다음 쪽으로
  Object.values(B.pages).forEach(p => {
    if (!p.s) return;
    p.s.ng = p.s.ng || p.id + 'f';
    if (!B.pages[p.s.ng]) throw new Error(p.id + ' challenge fail page missing');
    p.s.ok = p.s.ok || B.seq[p.s.ng];
    B.seq[p.id] = p.s.ok;
  });
  B.chName.E = '엔딩';
  S.endGroups.forEach(g => {
    const grp = { name: g.group, ids: [] };
    g.ends.forEach(p => {
      if (B.pages[p.id]) throw new Error('dup ' + p.id);
      const m = p.id.match(EN);
      if (!p.hint && m) p.hint = CF.hint[+m[1]];
      B.pages[p.id] = p; B.chap[p.id] = 'E'; B.chStart[p.id] = 1; B.endList.push(p.id); grp.ids.push(p.id);
    });
    B.endGroups.push(grp);
  });
  // 특별 결말 조건 하나 맞추기 (conf.js의 specials 설명 참고)
  function match(x, st, ctx, r) {
    if (x.hi === true && !ctx.hi) return false;
    if (x.hi === false && ctx.hi) return false;
    if (x.allHi && !LI.filter(k => k !== st.route).every(k => st.aff[k] >= B.hiCommon)) return false;
    if (x.fin && st.fin !== x.fin) return false;
    if (x.flag && (st.fl[x.flag[0]] || 0) < x.flag[1]) return false;
    if (x.pctMin != null && ctx.pct < x.pctMin) return false;
    if (x.weak && !(ctx.pct < x.weak[0] || ctx.sp < x.weak[1])) return false;
    return r(x.salt || x.id) < (x.chance == null ? 1 : x.chance);
  }
  // 결말 고르기. r(salt)는 플레이마다 고정된 난수.
  B.resolve = function (st, r) {
    const R = st.route, a = st.aff;
    const pct = st.tot ? st.ok / st.tot : 0;
    const spn = st.sp.ok + st.sp.ng, sp = spn ? st.sp.ok / spn : 0;
    const hi = a[R] >= B.hi[R], ctx = { hi, pct, sp };
    for (const x of CF.specials) if (match(x, st, ctx, r)) return x.id;
    const T = CF.trueEnd;
    if (hi && st.fin === 'k' && pct >= T.pct && sp >= T.sp && st.br === 'A') return 'E_' + R + '1';  // 진 엔딩
    const key = `${st.br || 'A'},${st.fin || 'k'},${hi ? 'hi' : 'lo'}`;
    const list = B.routeEnd[key];
    return 'E_' + R + list[Math.floor(r('end' + key) * list.length) % list.length];
  };
  // 루트 결말 번호(1~11)의 뜻은 시리즈 공통이다 (conf.js의 hint 설명과 같다).
  B.routeEnd = CF.routeEnd || {
    'A,k,hi': [2, 2], 'A,l,hi': [3], 'A,r,hi': [4], 'A,k,lo': [5], 'A,l,lo': [6], 'A,r,lo': [7],
    'B,k,hi': [8, 2], 'B,l,hi': [9, 3], 'B,r,hi': [4, 10], 'B,k,lo': [10, 5], 'B,l,lo': [11, 6], 'B,r,lo': [7, 11],
  };
})();
