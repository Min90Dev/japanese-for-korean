// 통합 앱(허브): 다섯 편을 한 앱에 묶는다. 이야기 고르기, 공통 진행·골드, 보상, 결말 체험, 컬렉션, 캐릭터 꾸미기, 시험용 상점.
// 각 편은 원래 HTML 그대로 iframe(srcdoc)으로 연다. 같은 출처라 localStorage를 같이 쓰므로, 허브는 각 편의 저장(진행·앨범)을 읽어 진행을 센다.
// 편 엔진에는 손대지 않는다. 편과의 연결은 window.__G(편 엔진의 손잡이)와 window.__back뿐이다.
(function () {
  const H = window.HUB, GAMES = window.HUB_GAMES, AVA = window.AVA;
  const $ = s => document.querySelector(s);
  const h = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const SKEY = H.key + '.v1';
  const LV = ['', '입문', '초급', '초중급'];
  const bat = w => { const c = w.charCodeAt(w.length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0; };
  const josa = (w, a, b) => w + (bat(w) ? a : b);
  const LVSET = { 1: { furi: 1, rate: 0.7 }, 2: { furi: 1, rate: 0.9 }, 3: { furi: 0, rate: 0.9 } };
  const ST = {}; H.stories.forEach(s => ST[s.id] = s);
  // ===== 허브 저장 =====
  const DEF = () => ({ v: 1, name: '', level: 1, auto: 1, gold: 0, goldLog: {}, paid: {}, owned: {}, unlocked: {}, ticketsUsed: 0, trialSeen: {}, trial: null, theme: 'base', looks: {}, tab: 'story',
    ava: { skin: 's1', hair: 'bob', hairC: 'black', eyes: 'dot', out: 'tee', head: 'none', face: 'none', hand: '' } });
  let S = load() || DEF();
  function load() { try { const v = JSON.parse(localStorage.getItem(SKEY)); return v && v.v === 1 ? Object.assign(DEF(), v) : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) {} }
  function readJSON(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function hash(s) { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  // ===== 진행 읽기 =====
  function endsOf(id) { // 실제로 본 결말 (체험 중인 편은 체험 전 저장을 기준으로)
    const s = ST[id];
    let m = readJSON(s.mkey);
    if (S.trial && S.trial.story === id) { try { m = JSON.parse(S.trial.before.m); } catch (e) { m = null; } }
    const e = (m && m.endings) || {};
    return s.endList.filter(k => e[k]);
  }
  function routeOf(endId) { const m = endId.match(/^E_([A-Z])\d+$/); return m ? m[1] : null; }
  function progress(id) {
    const s = ST[id], ends = endsOf(id), met = {};
    ends.forEach(e => { const r = routeOf(e); if (r) met[r] = 'real'; });
    Object.keys(S.trialSeen).forEach(k => { const [sid, e] = k.split(':'); if (sid === id) { const r = routeOf(e); if (r && !met[r]) met[r] = 'trial'; } });
    const sv = S.trial && S.trial.story === id ? null : readJSON(s.pkey);
    const m = readJSON(s.mkey);
    return { ends, n: ends.length, met, realMet: Object.values(met).filter(v => v === 'real').length, cont: !!(sv && sv.page), vocab: m && m.vocab ? Object.keys(m.vocab).length : 0 };
  }
  const totalEnds = () => H.stories.reduce((a, s) => a + progress(s.id).n, 0);
  const isOpen = id => ST[id].free || !!S.unlocked[id];
  const tickets = () => Math.floor(totalEnds() / 3) - S.ticketsUsed;
  // ===== 아이템과 보상 (모두 정해진 조건, 무작위 뽑기 없음) =====
  const ITEMS = [];
  const add = (slot, val, name, src) => ITEMS.push({ id: slot + ':' + val, slot, val, name, src });
  // 기본(처음부터)
  [['skin', 's1', '피부 1'], ['skin', 's2', '피부 2'], ['skin', 's3', '피부 3'], ['skin', 's4', '피부 4'], ['hair', 'bob', '단발'], ['hair', 'short', '짧은 머리'], ['hair', 'long', '긴 머리'], ['hair', 'ponytail', '묶은 머리'], ['hair', 'buns', '양갈래 번'],
    ['hairC', 'black', '검정'], ['hairC', 'brown', '갈색'], ['hairC', 'blonde', '금발'], ['eyes', 'dot', '동그란 눈'], ['eyes', 'smile', '웃는 눈'], ['eyes', 'sparkle', '반짝 눈'],
    ['out', 'tee', '티셔츠'], ['out', 'hoodie', '후드'], ['out', 'dress', '원피스'], ['head', 'none', '없음'], ['face', 'none', '없음'], ['hand', '', '없음']].forEach(a => add(a[0], a[1], a[2], { free: 1 }));
  // 결말 합계 보상
  const MILE = [[1, 'head', 'ribbon', '빨간 리본'], [3, 'face', 'blush', '볼터치'], [6, 'head', 'starPin', '별 머리핀'], [10, 'hairC', 'blue', '파란 머리'], [15, 'face', 'roundGlasses', '동그란 안경'], [25, 'head', 'crown', '왕관']];
  MILE.forEach(m => add(m[1], m[2], m[3], { total: m[0] }));
  // 편마다: 결말 3개 → 그 편 옷, 결말 8개 → 그 편 소품, 네 인물 모두 → 300골드(한 번)
  H.stories.forEach(s => { add('out', s.th.outfit, s.th.outfitName, { story: s.id, ends: 3 }); add('hand', s.th.hand, s.th.handName, { story: s.id, ends: 8 }); });
  // 골드 상점 (가격 고정)
  [['head', 'flower', '꽃 핀', 150], ['head', 'beret', '베레모', 200], ['head', 'strawHat', '밀짚모자', 200], ['head', 'headphones', '헤드폰', 250], ['head', 'catEars', '고양이 귀', 250], ['head', 'conductorCap', '모자(제복)', 220],
    ['face', 'sunglasses', '선글라스', 300], ['hairC', 'pink', '분홍 머리', 120], ['hairC', 'silver', '은색 머리', 120], ['hairC', 'mint', '민트 머리', 120]].forEach(a => add(a[0], a[1], a[2], { gold: a[3] }));
  const THEMES = [['base', '기본 크림', 0], ['sakura', '벚꽃', 400], ['night', '밤하늘', 400], ['matcha', '말차', 400]];
  function has(it) {
    const s = it.src;
    if (s.free) return true;
    if (s.total) return totalEnds() >= s.total;
    if (s.story) return progress(s.story).n >= s.ends;
    if (s.gold) return !!S.owned[it.id];
    return false;
  }
  function how(it) {
    const s = it.src;
    if (s.total) return `결말 합계 ${s.total}개`;
    if (s.story) return `${ST[s.story].short} 결말 ${s.ends}개`;
    if (s.gold) return `골드 ${s.gold}`;
    return '';
  }
  const ownedSet = () => new Set(ITEMS.filter(has).map(i => i.id));
  // ===== 화면 공통 =====
  function applyTheme() { document.documentElement.dataset.theme = S.theme; }
  function toast(m, ms) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), ms || 2000); }
  function coin(n, why) { const e = document.createElement('div'); e.className = 'coinpop'; e.textContent = `🪙 +${n}${why ? ' ' + why : ''}`; document.body.appendChild(e); setTimeout(() => e.remove(), 1600); }
  function modal(html, bind) { $('#mBox').innerHTML = html; $('#modal').classList.add('on'); if (bind) bind($('#mBox')); }
  function closeModal() { $('#modal').classList.remove('on'); }
  function ask(text, yes, fn) { modal(`<p>${text}</p><div class="row"><button class="btn" id="mNo">취소</button><button class="btn pri" id="mYes">${h(yes)}</button></div>`, b => { $('#mNo').onclick = closeModal; $('#mYes').onclick = () => { closeModal(); fn(); }; }); }
  function header() {
    $('#hAva').innerHTML = AVA.svg(S.ava, { cls: 'mini' });
    $('#hName').textContent = S.name || '이름 정하기';
    $('#hGold').textContent = S.gold;
    $('#hLv').textContent = '내 단계 ' + LV[S.level];
  }
  function show(tab) {
    S.tab = tab; save();
    document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    header();
    ({ story: storyTab, reward: rewardTab, coll: collTab, diy: diyTab, shop: shopTab })[tab]();
    $('#main').scrollTop = 0;
  }
  // ===== 이야기 =====
  function storyTab() {
    const list = H.stories.slice().sort((a, b) => (a.level === S.level ? -1 : 0) - (b.level === S.level ? -1 : 0) || a.level - b.level || a.id.localeCompare(b.id));
    $('#main').innerHTML = `<div class="sec">이야기 ${H.stories.length}편 <small>내 단계(${LV[S.level]})에 맞는 이야기를 먼저 보여 줘요</small></div><div class="stories">` + list.map(s => {
      const p = progress(s.id), open = isOpen(s.id);
      return `<div class="card story ${open ? '' : 'locked'}"><div class="hero"><img alt="" src="${s.hero}">${open ? '' : '<div class="lock">🔒 스토리 팩</div>'}</div>` +
        `<div class="body"><div class="tags"><span class="lv lv${s.level}">${LV[s.level]}</span>${s.level === S.level ? '<span class="rec">내 단계</span>' : ''}<span class="place">${h(s.short)}</span></div>` +
        `<b>${h(s.title)}</b><div class="subt">${h(s.sub)}</div>` +
        `<div class="bar"><i style="width:${p.n * 2}%"></i></div><div class="meta">결말 ${p.n}/50 · 만난 인물 ${Object.keys(p.met).length}/4 · 단어 ${p.vocab}</div>` +
        (open ? `<button class="btn pri" data-play="${s.id}">${p.cont ? '▶ 이어서 하기' : '▶ 시작하기'}</button>`
          : `<div class="row"><button class="btn" data-shop="1">상점에서 열기 (시험용)</button><button class="btn" data-trial="${s.id}">🎟 결말 체험</button></div>`) + `</div></div>`;
    }).join('') + '</div>';
    document.querySelectorAll('[data-play]').forEach(b => b.onclick = () => openGame(b.dataset.play));
    document.querySelectorAll('[data-shop]').forEach(b => b.onclick = () => show('shop'));
    document.querySelectorAll('[data-trial]').forEach(b => b.onclick = () => trialPicker(b.dataset.trial));
  }
  // ===== 보상 =====
  function rewardTab() {
    const tot = totalEnds(), t = tickets();
    let s = `<div class="card"><h3>🎟 결말 체험 티켓 ${t}장</h3><p>결말을 3개 볼 때마다 1장이 생겨요. 내 단계와 같거나 한 단계 위 이야기에서, 고른 인물의 마지막 장(8장)을 한 번 플레이해 결말까지 가 볼 수 있어요. 체험한 결말은 앨범에 남지 않고, 그 인물은 컬렉션에 '체험'으로 표시돼요.</p>` +
      `<button class="btn pri" id="bTrial" ${t > 0 ? '' : 'disabled'}>결말 체험하기</button><div class="meta">다음 티켓까지 결말 ${3 - tot % 3}개</div></div>`;
    s += `<div class="sec">결말 합계 보상 <small>지금 ${tot}개</small></div><div class="card list">` + MILE.map(m => {
      const ok = tot >= m[0];
      return `<div class="li ${ok ? 'done' : ''}"><span class="ck">${ok ? '✅' : '⬜'}</span><span>결말 ${m[0]}개</span><b>${h(m[3])}</b></div>`;
    }).join('') + `</div>`;
    s += `<div class="sec">이야기별 보상</div>` + H.stories.map(st => {
      const p = progress(st.id);
      const row = (ok, need, name) => `<div class="li ${ok ? 'done' : ''}"><span class="ck">${ok ? '✅' : '⬜'}</span><span>${need}</span><b>${h(name)}</b></div>`;
      return `<div class="card list"><h4>${h(st.short)} <small>결말 ${p.n}/50</small></h4>` + row(p.n >= 3, '결말 3개', st.th.outfitName + ' (옷)') + row(p.n >= 8, '결말 8개', st.th.handName + ' ' + st.th.hand) +
        row(p.realMet >= 4, '네 인물 결말 모두', '300골드') + row(p.n >= 1, '첫 결말', '100골드 + 내 모습 카드') + `</div>`;
    }).join('');
    s += `<div class="card"><h3>🪙 골드 얻는 법</h3><p>이야기를 읽다 보면 쪽을 넘길 때 무작위로 골드가 나와요. 뜻 맞히기를 맞히면 3골드, 도전 쪽을 성공하면 10골드, 새 결말은 50골드예요. 골드는 꾸미기 아이템과 테마에 써요. 골드는 팔지 않아요.</p></div>`;
    $('#main').innerHTML = s;
    $('#bTrial').onclick = () => trialPicker();
  }
  // ===== 결말 체험 =====
  function trialPicker(only) {
    if (tickets() <= 0) { modal(`<h3>체험 티켓이 없어요</h3><p>결말을 3개 볼 때마다 티켓 1장이 생겨요. 지금 결말 합계 ${totalEnds()}개예요.</p><button class="btn pri" id="mOk">확인</button>`, () => $('#mOk').onclick = closeModal); return; }
    const ok = s => s.level === S.level || s.level === S.level + 1;
    const list = H.stories.filter(s => (!only || s.id === only));
    modal(`<h3>어떤 결말을 체험할까요?</h3><p class="small">티켓 1장으로 고른 인물의 마지막 장을 한 번 플레이해요. 내 단계(${LV[S.level]})와 같거나 한 단계 위 이야기만 고를 수 있어요. 결말 전에 그만두면 티켓은 돌려드려요.</p>` +
      list.map(s => `<div class="tpick ${ok(s) ? '' : 'off'}"><div><span class="lv lv${s.level}">${LV[s.level]}</span> <b>${h(s.short)}</b>${ok(s) ? '' : ' <small>단계가 맞지 않아요</small>'}</div><div class="faces">` +
        s.LI.map(R => `<button class="face" ${ok(s) ? '' : 'disabled'} data-t="${s.id}:${R}"><img alt="" src="${s.cast[R].face}"><span>${h(s.cast[R].name)}</span></button>`).join('') + `</div></div>`).join('') +
      `<button class="btn" id="mNo">닫기</button>`, () => {
      $('#mNo').onclick = closeModal;
      document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const [sid, R] = b.dataset.t.split(':'); closeModal(); ask(`<b>${h(ST[sid].short)}</b>에서 <b>${h(ST[sid].cast[R].name)}</b>의 마지막 장을 체험할까요? 티켓 1장을 써요.`, '체험 시작', () => startTrial(sid, R)); });
    });
  }
  function startTrial(id, R) {
    const s = ST[id];
    S.ticketsUsed++;
    S.trial = { story: id, R, before: { k: localStorage.getItem(s.pkey), m: localStorage.getItem(s.mkey) }, ends0: endsOf(id), reached: null };
    save();
    openGame(id, true);
  }
  function setupTrial(w) {
    const G = w.__G, s = ST[S.trial.story], R = S.trial.R;
    const st = G.newState(S.name || '나');
    st.route = R; st.br = 'A'; st.aff[R] = (s.hi && s.hi[R] != null ? s.hi[R] : 40) + 6; st.tot = 20; st.ok = 20;
    if (st.sp) { st.sp.ok = 6; st.sp.ng = 0; }
    G.st = st; G.goPage(s.ch8[R]);
  }
  function endTrial() { // 편 화면을 먼저 닫고 나서 저장을 되돌린다 (편이 나중에 덮어쓰지 않게)
    const T = S.trial; if (!T) return;
    closeFrame();
    const s = ST[T.story];
    const put = (k, v) => { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); };
    put(s.pkey, T.before.k); put(s.mkey, T.before.m);
    if (T.reached) { S.trialSeen[T.story + ':' + T.reached] = Date.now(); toast(`체험 결말을 봤어요: ${s.cast[T.R].name}`, 2600); }
    else { S.ticketsUsed = Math.max(0, S.ticketsUsed - 1); toast('결말 전에 그만둬서 티켓을 돌려드렸어요', 2600); }
    S.trial = null; save(); show(S.tab === 'story' ? 'story' : S.tab);
  }
  // ===== 편 열기 =====
  let cur = null; // { id, w, trial, base }
  function openGame(id, trial) {
    const s = ST[id];
    const inject = `<style>#sQuit{display:none!important}</style>`;
    const html = GAMES[id].replace(/<head>/i, '<head>' + inject);
    const g = $('#game'); g.classList.add('on'); g.classList.toggle('trial', !!trial);
    $('#gTitle').textContent = (trial ? '🎟 체험 · ' + s.cast[S.trial.R].name + ' · ' : '') + s.short;
    $('#gEnd').style.display = trial ? '' : 'none'; $('#gEnd').textContent = '체험 그만두기';
    $('#gGold').textContent = S.gold;
    const f = document.createElement('iframe'); f.id = 'frame'; f.title = s.title;
    $('#gFrame').innerHTML = ''; $('#gFrame').appendChild(f);
    cur = { id, trial: !!trial, f, base: null, ready: false };
    f.onload = () => {
      const w = f.contentWindow; cur.w = w;
      const t0 = Date.now();
      const wait = () => {
        if (!cur || cur.f !== f) return;
        if (!w.__G) { if (Date.now() - t0 < 8000) return setTimeout(wait, 100); return; }
        cur.ready = true;
        if (trial) { if (opOn(w)) w.__back(); setTimeout(() => { setupTrial(w); }, 250); }
        else if (S.auto) { const m = w.__G.meta(); m.set.furi = LVSET[S.level].furi; m.set.rate = LVSET[S.level].rate; }
      };
      wait();
    };
    f.srcdoc = html;
    clearInterval(openGame.iv); openGame.iv = setInterval(tick, 500);
  }
  function opOn(w) { const d = w.document; return !!(d.querySelector('#op.on,#opening.on') || (w.OPENING && w.OPENING.on) || (w.OP && w.OP.on && w.OP.on())); }
  function atTitle(w) { const d = w.document; return !!d.querySelector('#title.on') && !d.querySelector('#modal.on') && !opOn(w); }
  function closeFrame() { clearInterval(openGame.iv); cur = null; $('#gFrame').innerHTML = ''; $('#game').classList.remove('on', 'trial'); }
  function closeGame() { if (S.trial) return endTrial(); closeFrame(); show(S.tab); }
  // 0.5초마다: 체험 결말 확인, 쪽 넘김·정답·도전·새 결말에 골드
  function tick() {
    if (!cur || !cur.ready || !cur.w || !cur.w.__G) return;
    const w = cur.w, G = w.__G;
    if (cur.trial) {
      const T = S.trial; if (!T) return;
      const now = Object.keys(G.meta().endings || {}).filter(k => ST[T.story].endList.includes(k) && !T.ends0.includes(k));
      if (now.length && !T.reached) { T.reached = now[0]; save(); $('#gEnd').textContent = '체험 마치기'; toast('체험 결말에 닿았어요! 다 보시면 "체험 마치기"를 눌러요', 3500); }
      else if (!T.reached && atTitle(w) && Date.now() - (cur.titleAt || (cur.titleAt = Date.now())) > 1500) endTrial();
      if (!atTitle(w)) cur.titleAt = 0;
      return;
    }
    const st = G.st, id = cur.id;
    if (st && st.seed != null) {
      const b = cur.base;
      const spok = st.sp ? st.sp.ok : 0;
      if (!b || b.seed !== st.seed || st.n < b.n) cur.base = { seed: st.seed, n: st.n, ok: st.ok, spok, page: st.page };
      else {
        let g = 0, why = '';
        if (st.n > b.n && st.page !== b.page) {
          const k = id + ':' + st.seed + ':' + st.page;
          if (!S.goldLog[k]) { S.goldLog[k] = 1; const r = hash(k); if (r % 100 < 30) { const n = 5 + (r >>> 8) % 16; g += n; why = '발견!'; } }
        }
        if (st.ok > b.ok) { g += 3 * (st.ok - b.ok); why = why || '정답'; }
        if (spok > b.spok) { g += 10 * (spok - b.spok); why = '도전 성공'; }
        if (g) { S.gold += g; coin(g, why); }
        cur.base = { seed: st.seed, n: st.n, ok: st.ok, spok, page: st.page };
        trimLog();
      }
    }
    payEndings(id);
    $('#gGold').textContent = S.gold;
  }
  function trimLog() { const k = Object.keys(S.goldLog); if (k.length > 3000) k.slice(0, 1000).forEach(x => delete S.goldLog[x]); save(); }
  // 새 결말: 50골드, 그 편 첫 결말이면 +100과 내 모습 카드, 네 인물 모두면 +300, 새로 열린 아이템 알림
  function payEndings(id) {
    if (S.trial && S.trial.story === id) return;
    const before = ownedSet();
    const ends = endsOf(id); let g = 0;
    const first = !ends.some(e => S.paid[id + ':' + e]);
    ends.forEach(e => { const k = id + ':' + e; if (!S.paid[k]) { S.paid[k] = 1; g += 50; } });
    if (!g) return;
    if (first) { g += 100; if (!S.looks[id]) S.looks[id] = Object.assign({}, S.ava); }
    if (progress(id).realMet >= 4 && !S.paid[id + ':all4']) { S.paid[id + ':all4'] = 1; g += 300; }
    S.gold += g; save(); coin(g, '새 결말');
    const after = ownedSet();
    const got = ITEMS.filter(i => after.has(i.id) && !before.has(i.id));
    if (got.length) setTimeout(() => toast('보상: ' + got.map(i => i.name).join(', ') + ' 획득!', 3200), 900);
  }
  function syncPaid() { H.stories.forEach(s => { if (isOpen(s.id) || endsOf(s.id).length) payEndings(s.id); }); }
  // ===== 컬렉션 =====
  function collTab() {
    let s = `<div class="sec">만난 인물 <small>결말을 보면 그 인물 카드가 열려요</small></div>`;
    H.stories.forEach(st => {
      const p = progress(st.id);
      s += `<div class="card"><h4>${h(st.short)}</h4><div class="faces">` + st.LI.map(R => {
        const m = p.met[R];
        return `<div class="face ${m ? m : 'off'}"><img alt="" src="${st.cast[R].face}">${m === 'trial' ? '<em>체험</em>' : ''}<span>${m ? h(st.cast[R].name) : '???'}</span></div>`;
      }).join('') + `</div></div>`;
    });
    s += `<div class="sec">내가 플레이한 모습 <small>이야기마다 첫 결말을 볼 때 그때 꾸민 모습이 남아요</small></div><div class="looks">` + H.stories.map(st => {
      const L = S.looks[st.id];
      return `<div class="look ${L ? '' : 'off'}">${L ? AVA.svg(L, { bg: 'var(--card2)' }) : '<div class="ph">?</div>'}<span>${h(st.short)}</span>${L ? `<button class="btn sm" data-relook="${st.id}">지금 모습으로</button>` : ''}</div>`;
    }).join('') + `</div>`;
    $('#main').innerHTML = s;
    document.querySelectorAll('[data-relook]').forEach(b => b.onclick = () => { S.looks[b.dataset.relook] = Object.assign({}, S.ava); save(); collTab(); toast('지금 모습으로 바꿨어요'); });
  }
  // ===== 꾸미기 =====
  const SLOTS = [['skin', '피부'], ['hair', '머리 모양'], ['hairC', '머리 색'], ['eyes', '눈'], ['out', '옷'], ['head', '머리 장식'], ['face', '얼굴 장식'], ['hand', '소품']];
  function chipFace(slot, val) {
    if (slot === 'skin') return `<i class="sw" style="background:${AVA.SKIN[val]}"></i>`;
    if (slot === 'hairC') return `<i class="sw" style="background:${AVA.HAIRC[val]}"></i>`;
    if (slot === 'out') return `<i class="sw" style="background:${AVA.OUT[val].c}"></i>`;
    if (slot === 'hand') return val ? `<i class="em">${val}</i>` : '';
    return '';
  }
  function diyTab() {
    const own = ownedSet();
    let s = `<div class="card diy"><div class="big">${AVA.svg(S.ava, { bg: 'var(--card2)' })}</div><label>이름 <input id="dName" maxlength="10" value="${h(S.name)}" placeholder="이야기에서 불릴 이름"></label><div class="small">이름은 결말 체험에서 쓰여요. 각 이야기 첫 화면의 이름은 그 이야기에서 따로 정해요.</div></div>`;
    SLOTS.forEach(([slot, label]) => {
      s += `<div class="sec">${label}</div><div class="chips">` + ITEMS.filter(i => i.slot === slot).map(i => {
        const ok = own.has(i.id), on = S.ava[slot] === i.val;
        return `<button class="chip ${on ? 'on' : ''} ${ok ? '' : 'lock'}" data-slot="${slot}" data-val="${h(i.val)}" data-ok="${ok ? 1 : 0}" data-how="${h(how(i))}">${chipFace(slot, i.val)}${h(i.name)}${ok ? '' : ` <small>🔒 ${h(how(i))}</small>`}</button>`;
      }).join('') + `</div>`;
    });
    $('#main').innerHTML = s;
    $('#dName').onchange = e => { S.name = e.target.value.trim().slice(0, 10); save(); header(); };
    document.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => {
      if (b.dataset.ok !== '1') { toast('잠겨 있어요: ' + b.dataset.how); return; }
      S.ava[b.dataset.slot] = b.dataset.val; save(); const y = $('#main').scrollTop; diyTab(); header(); $('#main').scrollTop = y;
    });
  }
  // ===== 상점 (시험용) =====
  function shopTab() {
    let s = `<div class="testbar">시험용 상점이에요. 실제 결제는 일어나지 않고, 버튼을 누르면 이 기기에서만 바로 열려요.</div>`;
    s += `<div class="sec">스토리 팩 <small>실제 앱에서는 돈으로 사는 부분 (어학 단계별)</small></div>`;
    [1, 2, 3].forEach(lv => {
      const ss = H.stories.filter(x => x.level === lv); if (!ss.length) return;
      s += `<div class="card list"><h4><span class="lv lv${lv}">${LV[lv]}</span> 이야기</h4>` + ss.map(x => `<div class="li"><span>${h(x.short)}</span><b>${h(x.title)}</b>` +
        (x.free ? '<em>무료</em>' : S.unlocked[x.id] ? '<em>열림 (시험)</em>' : `<button class="btn sm pri" data-buy="${x.id}">시험 구매</button>`) + `</div>`).join('') + `</div>`;
    });
    s += `<div class="sec">골드 상점 <small>플레이로 모은 골드로 사요. 골드는 팔지 않아요. 지금 🪙 ${S.gold}</small></div><div class="card list">` +
      ITEMS.filter(i => i.src.gold).map(i => `<div class="li"><span class="pv">${AVA.svg(Object.assign({}, S.ava, { [i.slot]: i.val }), { cls: 'pv' })}</span><b>${h(i.name)}</b>` +
        (S.owned[i.id] ? '<em>가지고 있음</em>' : `<button class="btn sm" data-gbuy="${i.id}" ${S.gold >= i.src.gold ? '' : 'disabled'}>🪙 ${i.src.gold}</button>`) + `</div>`).join('') + `</div>`;
    s += `<div class="sec">테마 <small>앱 색을 바꿔요 (골드)</small></div><div class="card list">` + THEMES.map(([id, name, price]) => {
      const own = !price || S.owned['theme:' + id];
      return `<div class="li"><i class="sw th-${id}"></i><b>${name}</b>` + (S.theme === id ? '<em>사용 중</em>' : own ? `<button class="btn sm" data-th="${id}">쓰기</button>` : `<button class="btn sm" data-tbuy="${id}" ${S.gold >= price ? '' : 'disabled'}>🪙 ${price}</button>`) + `</div>`;
    }).join('') + `</div>`;
    $('#main').innerHTML = s;
    document.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const x = ST[b.dataset.buy]; ask(`<b>${h(x.title)}</b> 스토리 팩을 시험으로 열까요?<br><small>실제 결제는 없어요. 이 기기에서만 열려요.</small>`, '시험으로 열기', () => { S.unlocked[x.id] = 'test'; save(); toast(`${josa(x.short, '이', '가')} 열렸어요`); shopTab(); }); });
    document.querySelectorAll('[data-gbuy]').forEach(b => b.onclick = () => { const it = ITEMS.find(i => i.id === b.dataset.gbuy); ask(`<b>${h(josa(it.name, '을', '를'))}</b> 🪙 ${it.src.gold}에 살까요?`, '사기', () => { if (S.gold < it.src.gold) return toast('골드가 모자라요'); S.gold -= it.src.gold; S.owned[it.id] = 1; save(); header(); toast('샀어요! 꾸미기에서 써 보세요'); shopTab(); }); });
    document.querySelectorAll('[data-tbuy]').forEach(b => b.onclick = () => { const t = THEMES.find(x => x[0] === b.dataset.tbuy); ask(`<b>${t[1]}</b> 테마를 🪙 ${t[2]}에 살까요?`, '사기', () => { if (S.gold < t[2]) return toast('골드가 모자라요'); S.gold -= t[2]; S.owned['theme:' + t[0]] = 1; S.theme = t[0]; save(); applyTheme(); header(); shopTab(); }); });
    document.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { S.theme = b.dataset.th; save(); applyTheme(); shopTab(); });
  }
  // ===== 설정 =====
  function settings() {
    modal(`<h3>설정</h3><div>내 일본어 단계</div><div class="seg">${[1, 2, 3].map(l => `<button data-lv="${l}" class="${S.level === l ? 'on' : ''}">${LV[l]}</button>`).join('')}</div>` +
      `<p class="small">단계에 따라 추천 이야기, 결말 체험으로 고를 수 있는 이야기, 이야기 안의 후리가나와 읽기 속도가 바뀌어요. (입문: 후리가나·느리게, 초급: 후리가나·보통, 초중급: 후리가나 끔)</p>` +
      `<label class="tg"><input type="checkbox" id="sAuto" ${S.auto ? 'checked' : ''}> 이야기를 열 때 단계에 맞춰 후리가나·속도 자동 설정</label>` +
      `<button class="btn" id="sReset">시험용: 모음집과 다섯 편 진행을 처음으로</button><button class="btn pri" id="sClose">닫기</button>`, () => {
      document.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { S.level = +b.dataset.lv; save(); settings(); show(S.tab); });
      $('#sAuto').onchange = e => { S.auto = e.target.checked ? 1 : 0; save(); };
      $('#sClose').onclick = closeModal;
      $('#sReset').onclick = () => ask('모음집(골드·보상·꾸미기)과 다섯 편의 진행·앨범을 모두 지울까요? 되돌릴 수 없어요.', '모두 지우기', () => {
        H.stories.forEach(s => { localStorage.removeItem(s.pkey); localStorage.removeItem(s.mkey); }); localStorage.removeItem(SKEY); S = DEF(); save(); applyTheme(); show('story');
      });
    });
  }
  // ===== 시작 =====
  document.querySelectorAll('nav button').forEach(b => b.onclick = () => show(b.dataset.tab));
  $('#hSet').onclick = settings; $('#hAva').onclick = () => show('diy'); $('#hName').onclick = () => show('diy');
  $('#gBack').onclick = () => closeGame(); $('#gEnd').onclick = () => endTrial();
  $('#modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
  window.__back = () => {
    if ($('#modal').classList.contains('on')) return closeModal();
    if (cur) { if (cur.w && cur.ready && !atTitle(cur.w)) return cur.w.__back(); return closeGame(); }
    if (S.tab !== 'story') return show('story');
    if (window.Android && Android.exit) Android.exit();
  };
  $('#appTitle').textContent = H.label;
  if (S.trial) { const T = S.trial; S.trial = T; endTrial(); } // 앱이 체험 중에 꺼졌으면 저장을 되돌린다
  applyTheme(); syncPaid(); show(S.tab || 'story');
  window.__HUB = { get S() { return S; }, ST, ITEMS, progress, totalEnds, tickets, openGame, closeGame, endTrial, startTrial, show, get cur() { return cur; }, tick };
})();
