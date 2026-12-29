// 책 묶기: window.STORY(이야기 글을 읽은 데이터)로 쪽·장·결말을 잇고, 결말 고르는 규칙을 둔다.
(function () {
  const S = window.STORY;
  const B = window.BOOK = { pages: {}, seq: {}, chap: {}, chName: {}, chNum: {}, chStart: {}, chOrder: [], start: null, routeStart: {}, endList: [], endGroups: [], hi: { A: 41, K: 48, R: 48, Z: 42 }, hiCommon: 8 };
  const LI = B.LI = ['A', 'K', 'R', 'Z'];
  const TH = window.THEME, FL = B.FL = TH.fl; // FL[0]: 동료(마스코트), FL[1]: 생활·가게, FL[2]: 라이벌에게 친절
  B.hi = TH.hi || B.hi; B.hiCommon = TH.hiCommon || B.hiCommon;
  let last = null, lastKey = null;
  S.chapters.forEach(ch => {
    const key = ch.key, pages = ch.pages;
    B.chName[key] = ch.name; B.chNum[key] = ch.num;
    // 앞 장의 마지막 쪽을 이 장 첫 쪽으로 잇는다 (루트 첫 장, 8장 뒤는 잇지 않음)
    if (last && !B.pages[last].n && !B.pages[last].s && !/^[AKRZ]5$/.test(key) && !/8$/.test(lastKey)) B.seq[last] = pages[0].id;
    last = pages[pages.length - 1].id; lastKey = key;
    pages.forEach((p, i) => {
      if (B.pages[p.id]) throw new Error('dup ' + p.id);
      B.pages[p.id] = p; B.chap[p.id] = key;
      if (i < pages.length - 1 && !p.n) B.seq[p.id] = pages[i + 1].id;
      if (p.n) B.seq[p.id] = p.n;
    });
    B.chStart[pages[0].id] = 1; B.chOrder.push(pages[0].id);
    if (!B.start) B.start = pages[0].id;
    const m = key.match(/^([AKRZ])5$/); if (m) B.routeStart[m[1]] = pages[0].id;
  });
  // 마법 주문 쪽: 실패하면 ID+f 쪽, 성공하면 실패 쪽 다음 쪽으로
  Object.values(B.pages).forEach(p => {
    if (!p.s) return;
    p.s.ng = p.s.ng || p.id + 'f';
    if (!B.pages[p.s.ng]) throw new Error(p.id + ' spell fail page missing');
    p.s.ok = p.s.ok || B.seq[p.s.ng];
    B.seq[p.id] = p.s.ok;
  });
  B.chName.E = '엔딩';
  const HINT = {
    1: 'A 갈림길 · 높은 호감 · 일본어 고백 · 이해도 80%·' + TH.skill + ' 60% 이상',
    2: '높은 호감 · 일본어 고백', 3: '높은 호감 · 한국어로 대답', 4: '높은 호감 · 마음을 숨김',
    5: '낮은 호감 · 일본어로 대답', 6: '낮은 호감 · 한국어로 대답', 7: '낮은 호감 · 마음을 숨김',
    8: 'B 갈림길 · 높은 호감 · 일본어 고백', 9: 'B 갈림길 · 높은 호감 · 한국어로 대답',
    10: 'B 갈림길 · 마음을 숨기거나 호감이 낮음', 11: 'B 갈림길 · 낮은 호감',
  };
  S.endGroups.forEach(g => {
    const grp = { name: g.group, ids: [] };
    g.ends.forEach(p => {
      if (B.pages[p.id]) throw new Error('dup ' + p.id);
      const m = p.id.match(/^E_[AKRZ](\d+)$/);
      if (!p.hint && m) p.hint = HINT[+m[1]];
      B.pages[p.id] = p; B.chap[p.id] = 'E'; B.chStart[p.id] = 1; B.endList.push(p.id); grp.ids.push(p.id);
    });
    B.endGroups.push(grp);
  });
  // 결말 고르기. r(salt)는 플레이마다 고정된 난수.
  B.resolve = function (st, r) {
    const R = st.route, a = st.aff;
    const pct = st.tot ? st.ok / st.tot : 0;
    const spn = st.sp.ok + st.sp.ng, sp = spn ? st.sp.ok / spn : 0;
    const hi = a[R] >= B.hi[R];
    const others = LI.filter(k => k !== R);
    if (r('dream') < 0.03) return 'E_X6';                                                         // 전부 꿈?
    if (hi && others.every(k => a[k] >= B.hiCommon) && r('harem') < 0.6) return 'E_X1';            // 모두가 청혼
    if (!hi && st.fin === 'r' && st.fl[FL[2]] >= 4 && r('demon') < 0.7) return 'E_X5';              // 마왕의 한국어 선생님
    if (!hi && pct >= 0.9 && st.fl[FL[0]] >= 7 && r('momo') < 0.7) return 'E_X3';                    // 모모와 통역사
    if (!hi && st.fin === 'l' && st.fl[FL[1]] >= 6 && r('food') < 0.7) return 'E_X4';                // 타마의 경단 가게
    if (!hi && st.fin === 'r' && (pct < 0.6 || sp < 0.4) && r('home') < 0.6) return 'E_X2';        // 서울로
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
