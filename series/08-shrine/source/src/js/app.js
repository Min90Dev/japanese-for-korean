// 엔진: 만화 쪽 읽기 → 일본어 뜻 맞추기 → 대답 고르기(또는 마법 주문) → 다음 쪽. 오프라인, 저장은 localStorage.
(function () {
  const $ = s => document.querySelector(s);
  const B = window.BOOK, UI = window.UI, RE = window.REACT, ART = window.ART, CFG = window.CFG;
  const LI = B.LI;
  const KEY = CFG.key + '.v1', MKEY = CFG.key + '.meta.v1';
  const LRE = '[' + LI.join('') + ']', FRE = '(' + CFG.flags.join('|') + ')';
  let st = null;
  let meta = load(MKEY) || { endings: {}, vocab: {}, snaps: {}, set: { fs: 16, rate: 0.9, furi: 1 }, seen: {} };
  if (meta.set.furi == null) meta.set.furi = 1;
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); localStorage.setItem(MKEY, JSON.stringify(meta)); } catch (e) {} }
  const t = k => UI[k] != null ? UI[k] : k;
  // 이름 + 조사: {N은} {N이} {N을} {N과} {N아} {N이에요} {N이랑}
  function hasBat(w) { const c = w.charCodeAt(w.length - 1); if (c < 0xac00 || c > 0xd7a3) return false; return (c - 0xac00) % 28 !== 0; }
  function sub(s) {
    if (!s) return '';
    const n = (st && st.name) || UI.defName, b = hasBat(n);
    return s.replace(/\{N(은|는|이|가|을|를|과|와|아|야|이에요|예요|이랑|랑)?\}/g, (m, j) => {
      if (!j) return n;
      const pair = { '은': ['은', '는'], '는': ['은', '는'], '이': ['이', '가'], '가': ['이', '가'], '을': ['을', '를'], '를': ['을', '를'], '과': ['과', '와'], '와': ['과', '와'], '아': ['아', '야'], '야': ['아', '야'], '이에요': ['이에요', '예요'], '예요': ['이에요', '예요'], '이랑': ['이랑', '랑'], '랑': ['이랑', '랑'] }[j];
      return n + (b ? pair[0] : pair[1]);
    });
  }
  function h(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
  // 일본어: 漢字[かな] → 후리가나
  const RUBY = /([\u4e00-\u9fff\u3005\u3006\u30f6]+)\[([\u3040-\u30ff]+)\]/g;
  function ja(s) { return h(sub(s)).replace(RUBY, (m, k, r) => meta.set.furi ? `<ruby>${k}<rt>${r}</rt></ruby>` : k); }
  function speakText(s) { return sub(s).replace(RUBY, (m, k, r) => r); }
  function plain(s) { return sub(s).replace(RUBY, (m, k) => k); }
  function toast(m, ms) { const e = $('#toast'); e.textContent = m; e.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.display = 'none', ms || 1800); }
  function rnd(seed, salt) { let x = (seed ^ hashStr(salt)) >>> 0; x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; }
  function hashStr(s) { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  // ===== 읽어주기 (일본어) =====
  function tts(text, quiet) {
    const no = () => { if (!quiet) toast(t('noTts'), 3200); };
    try {
      if (window.Android && Android.ttsState) { if (Android.ttsState() === 1) { Android.speak(text, meta.set.rate); return; } no(); return; }
      if (window.speechSynthesis) {
        const v = speechSynthesis.getVoices().find(v => /^ja/i.test(v.lang));
        if (!v) { no(); return; }
        speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'ja-JP'; u.voice = v; u.rate = meta.set.rate; speechSynthesis.speak(u); return;
      }
    } catch (e) {}
    no();
  }
  // ===== 화면 =====
  function show(id) { document.querySelectorAll('.scr').forEach(e => e.classList.toggle('on', e.id === id)); window.scrollTo(0, 0); $('#' + id).scrollTop = 0; }
  function heroArt() { return `<div class="hero">${ART.panel(600, 330, CFG.heroBg, CFG.heroCast)}</div>`; }
  function titleScreen() {
    $('#tTitle').textContent = t('title'); $('#tSub').textContent = t('sub'); $('#titleHero').innerHTML = heroArt();
    $('#tNameL').textContent = t('name');
    const s = load(KEY);
    $('#tName').value = (s && s.name) || meta.lastName || UI.defName;
    $('#bNew').textContent = t('newGame'); $('#bCont').textContent = t('cont'); $('#bCont').disabled = !s; $('#bCont').style.opacity = s ? 1 : .5;
    $('#bCh').textContent = t('chapters');
    $('#bAlbum').textContent = `${t('album')} ${Object.keys(meta.endings).filter(k => B.pages[k]).length}/${B.endList.length}`;
    $('#bVocab').textContent = `${t('vocab')} ${Object.keys(meta.vocab).length}`;
    $('#bSet').textContent = t('settings'); $('#bOp').textContent = '🎬 ' + t('opening');
    $('#tNote').textContent = t('credits');
    show('title');
  }
  function newState(name) {
    return { v: 1, name, page: B.start, aff: Object.fromEntries(LI.map(k => [k, 0])), fl: Object.fromEntries(CFG.flags.map(k => [k, 0])), sp: { ok: 0, ng: 0 },
      ok: 0, tot: 0, route: null, br: null, fin: null, seed: (Math.random() * 1e9) >>> 0, n: 0, solved: {}, chosen: {}, spell: {} };
  }
  function startNew() {
    const name = ($('#tName').value || '').trim() || UI.defName;
    meta.lastName = name; st = newState(name); save(); goPage(B.start);
  }
  // ===== 쪽 =====
  function goPage(id) {
    st.page = id; st.n++; st.reacted = 0;
    if (B.chStart[id]) meta.snaps[id] = JSON.parse(JSON.stringify(st));
    meta.seen[id] = 1; save(); render();
  }
  function castOf(p) { return (p.cast || '').split(/\s+/).filter(Boolean).map(c => { const [a, e] = c.split(':'); return [a, e || 'n']; }); }
  function panelArt(p, pn, W, H) {
    const who = pn.w; const opt = pn.o || '';
    let bg = p.bg, cast, mode = '';
    const [code, emo] = who.split(':');
    if (code === 'n') cast = castOf(p).slice(0, 3);
    else if (code === 'x') { bg = 'shock'; cast = castOf(p).slice(0, 2).map(c => [c[0], 'o']); }
    else { cast = [[code, emo || 'n']]; mode = 'close'; }
    if (opt) opt.split(';').forEach(o => {
      o = o.trim();
      if (o.startsWith('bg=')) bg = o.slice(3);
      else if (o.startsWith('cast=')) { cast = o.slice(5).split(',').filter(Boolean).map(c => { const [a, e] = c.split(':'); return [a, e || 'n']; }); mode = cast.length === 1 ? 'close' : ''; }
      else if (o === 'wide') mode = '';
      else if (o === 'close') mode = 'close';
    });
    return ART.panel(W, H, bg, cast, mode);
  }
  function layout(n) { return { 3: ['w', 'h', 'h'], 4: ['w', 'h', 'h', 'w'], 5: ['w', 'h', 'h', 'h', 'h'], 6: ['w', 'h', 'h', 'w', 'h', 'h'] }[n] || Array(n).fill('h'); }
  const isMe = c => c === 'me' || c === 'mg';
  function bubble(p, pn, i, revealed) {
    const code = pn.w.split(':')[0];
    const isQ = p.q && p.q[0] === i;
    if (code === 'n') return `<div class="bub nar">${h(sub(pn.ko))}</div>`;
    if (isMe(code) && !pn.jp) return `<div class="bub me"><span class="who">${h(sub(st.name))}</span>${h(sub(pn.ko))}</div>`;
    const tr = `<span class="tr ${revealed || isMe(code) ? '' : 'hid'}">${h(sub(pn.ko))}</span>`;
    if (code === 'x') return `<div class="bub sfx"><span class="ja">${ja(pn.jp)}</span>${revealed ? `<span class="tr" style="font-size:.4em">${h(sub(pn.ko))}</span>` : ''}</div>`;
    const nm = isMe(code) ? st.name : (ART.C[code] || ART.C.W).name;
    return `<div class="bub${isQ ? ' q' : ''}${isMe(code) ? ' me' : ''}" data-say="${h(speakText(pn.jp))}"><span class="who">${h(nm)}</span><span class="ja">${ja(pn.jp)}</span>${tr}</div>`;
  }
  const HC = CFG.heart;
  function heartsHtml() { return LI.map(k => `<span style="color:${HC[k]}">♥<b style="color:#fff">${st.aff[k]}</b></span>`).join('') + (CFG.rank ? `<span title="${t('rank')}">🛡<b style="color:#fff">${CFG.rank(st.sp.ok)}</b></span>` : ''); }
  function render() {
    const p = B.pages[st.page]; if (!p) { titleScreen(); return; }
    const ch = B.chap[st.page];
    $('#rTitle').textContent = `${B.chName[ch] || ''} · ${st.n}${t('page')}`;
    $('#rHearts').innerHTML = heartsHtml();
    const solved = !p.q || st.solved[p.id];
    let html = '';
    if (B.chStart[p.id]) html += `<div class="chcard">${h(p.end ? t('ending') : B.chNum[ch] || '')}<b>${h(p.end ? sub(p.title) : B.chName[ch])}</b></div>`;
    const lay = layout(p.p.length);
    html += `<div class="sheet"><div class="grid">` + p.p.map((pn, i) => {
      const w = lay[i] === 'w';
      return `<div class="pn ${w ? 'w' : ''}">${panelArt(p, pn, w ? 600 : 300, 315)}${bubble(p, pn, i, solved)}</div>`;
    }).join('') + `</div></div>`;
    if (p.end) html += endCard(p);
    else if (p.q && !solved) html += quizCard(p);
    else html += afterQuiz(p);
    $('#rBody').innerHTML = html;
    bind(p);
    show('reader');
  }
  function wordsHtml(p) { return p.w && p.w.length ? `<div class="card"><h3>${t('words')}</h3><div class="chips">${p.w.map(w => `<span class="chip" data-say="${h(speakText(w[0]))}"><b class="ja">${ja(w[0])}</b>${h(w[1])}</span>`).join('')}</div></div>` : ''; }
  function shuffled(id, arr) { return arr.map((o, i) => [o, i]).sort((a, b) => hashStr(id + a[1]) - hashStr(id + b[1])); }
  function quizCard(p) {
    const pn = p.p[p.q[0]];
    return `<div class="card"><h3>${t('quizQ')}</h3><div class="qline ja"><button class="spk" data-say="${h(speakText(pn.jp))}">🔊</button><span>${ja(pn.jp)}</span></div>` +
      shuffled(p.id, p.q.slice(1)).map(([o, i]) => `<button class="opt" data-q="${i}">${h(sub(o))}</button>`).join('') + `</div>`;
  }
  function afterQuiz(p) {
    let s = wordsHtml(p);
    if (p.s) return s + (p.s.kind === 'b' ? battleCard(p) : p.s.kind === 'w' ? wishCard(p) : spellCard(p));
    if (st.chosen[p.id] != null && st.page === p.id && st.reacted) return s + reactCard(p, st.chosen[p.id]);
    if (p.r && p.r.length) {
      s += `<div class="card"><h3>${t('replyQ')}</h3>` + p.r.map((r, i) => `<button class="opt" data-r="${i}">${h(sub(r[0]))}${r[1] ? `<span class="kk ja">🗨 ${ja(r[1])}</span>` : ''}</button>`).join('') + `</div>`;
    } else s += `<button class="big pink" id="bNext">${t('next')}</button>`;
    return s;
  }
  const RING = `<svg class="ring" viewBox="-60 -60 120 120"><circle r="54" fill="none" stroke="#ffd36b" stroke-width="3"/><circle r="40" fill="none" stroke="#ff8fc8" stroke-width="2" stroke-dasharray="6 4"/><path d="M0,-54 L47,27 L-47,27 Z M0,54 L-47,-27 L47,-27 Z" fill="none" stroke="#ffd36b" stroke-width="2"/><circle r="8" fill="#fff"/></svg>`;
  function spellCard(p) {
    const s = p.s, res = st.spell[p.id];
    const prompt = s.prompt || `'${s.ko}'${hasBat(s.ko) ? '을' : '를'} 일본어로!`;
    if (!res) {
      return `<div class="card spell">${RING}<h3>${t('spellQ')}</h3><div style="text-align:center;font-weight:700;margin-bottom:6px">${h(sub(prompt))}</div>` +
        shuffled(p.id + 's', [s.a, ...s.opts]).map(([o, i]) => `<button class="opt ja" data-s="${i}">${ja(o)}</button>`).join('') + `</div>`;
    }
    return `<div class="card spell">${RING}<div class="res">${res === 'ok' ? t('spellOk') : t('spellNg')}</div><div style="text-align:center">${t('spellAns')} <b class="ja" style="font-size:1.3em">${ja(s.a)}</b> = ${h(s.ko)}</div></div>` +
      `<button class="big pink" id="bNext">${t('next')}</button>`;
  }
  // ===== 전투 (!b): 라운드마다 상황 읽기 → 명령 고르기. 절반 넘게 맞히면 승리 =====
  function battleCard(p) {
    const R = p.s.rounds, res = st.spell[p.id] || (st.spell[p.id] = []);
    const done = res.length >= R.length;
    let s = `<div class="card spell battle"><h3>${t('battleQ')}</h3><div class="hp">${R.map((r, i) => `<span class="${res[i] == null ? '' : res[i] ? 'win' : 'lose'}">${i + 1}</span>`).join('')}</div>`;
    res.forEach((ok, i) => { const r = R[i]; s += `<div class="past"><span class="ja">${ja(r.jp)}</span> <small>${h(r.ko)}</small><br>${ok ? '✅' : '❌'} ${t('battleAns')}: <b class="ja">${ja(r.a)}</b> = ${h(r.ako)}</div>`; });
    if (!done) {
      const k = res.length, r = R[k];
      s += `<div class="round">${t('battleRound')} ${k + 1}/${R.length}</div><div class="qline ja"><button class="spk" data-say="${h(speakText(r.jp))}">🔊</button><span>${ja(r.jp)}</span></div><div class="sit">${h(sub(r.ko))}</div>` +
        shuffled(p.id + 'b' + k, [r.a, ...r.opts]).map(([o, i]) => `<button class="opt ja" data-b="${i}">${ja(o)}</button>`).join('') + `</div>`;
      return s;
    }
    const win = battleWin(p);
    return s + `<div class="res">${win ? t('battleWin') : t('battleLose')}</div></div><button class="big pink" id="bNext">${t('next')}</button>`;
  }
  function battleWin(p) { const res = st.spell[p.id] || []; return res.filter(Boolean).length * 2 > p.s.rounds.length; }
  // ===== 소원 (!w): 부탁 말 듣기 → 알맞은 것 건네기 =====
  function wishCard(p) {
    const w = p.s, res = st.spell[p.id];
    const head = `<div class="card spell wish"><h3>${t('wishQ')}</h3><div class="qline ja"><button class="spk" data-say="${h(speakText(w.req[0]))}">🔊</button><span>${ja(w.req[0])}</span></div>`;
    if (!res) return head + `<div class="grid2">` + shuffled(p.id + 'w', [[w.a, w.ico], ...w.opts.map((o, i) => [o, w.icos[i]])]).map(([o, i]) => `<button class="opt ja ic" data-w="${i}"><span class="emo">${o[1] || '🎁'}</span>${ja(o[0])}</button>`).join('') + `</div></div>`;
    return head + `<div class="sit">${h(sub(w.req[1]))}</div><div class="res">${res === 'ok' ? t('wishOk') : t('wishNg')}</div><div style="text-align:center">${t('wishAns')} <span class="emo">${w.ico}</span> <b class="ja" style="font-size:1.3em">${ja(w.a)}</b> = ${h(w.ko)}</div></div><button class="big pink" id="bNext">${t('next')}</button>`;
  }
  function reactCard(p, i) {
    const r = p.r[i];
    let s = '';
    if (r[1]) s += `<div class="card react"><div class="face">${ART.panel(200, 200, 'sparkle', [[st.mg ? 'mg' : 'me', 'h']], 'face')}</div><div class="txt"><div class="kr ja" data-say="${h(speakText(r[1]))}">${ja(r[1])}</div><div>${h(sub(r[0]))}</div></div></div>`;
    if (r[3]) {
      const [who, key] = r[3].split(':'); const rr = RE[key] || RE.hm;
      const nm = (ART.C[who] || ART.C.W).name;
      s += `<div class="card react"><div class="face">${ART.panel(200, 200, 'sparkle', [[who, rr[2]]], 'face')}</div><div class="txt"><div style="font-size:.8em;color:#c0306a;font-weight:700">${h(nm)}</div><div class="kr ja" data-say="${h(rr[0])}">${ja(rr[0])}</div><div>${h(rr[1])}</div>${fxLine(r[2])}</div></div>`;
    }
    return s + `<button class="big pink" id="bNext">${t('next')}</button>`;
  }
  function fxLine(fx) {
    if (!fx) return '';
    const out = [];
    fx.split(/\s+/).forEach(tok => { const m = tok.match(new RegExp('^(' + LRE + ')(-?\\d+)$')); if (m) out.push(`${ART.C[m[1]].name} ${+m[2] > 0 ? '♥+' + m[2] : '💔' + m[2]}`); });
    return out.length ? `<div class="fxline">${h(out.join('  '))}</div>` : '';
  }
  function stats() {
    const pct = st.tot ? Math.round(st.ok / st.tot * 100) : 0, n = st.sp.ok + st.sp.ng;
    return `${t('learn')} ${pct}% · ${t('magic')} ${st.sp.ok}/${n}` + (CFG.rank ? ` · ${t('rank')} ${CFG.rank(st.sp.ok)}` : '');
  }
  function endCard(p) {
    const idx = B.endList.indexOf(p.id) + 1;
    meta.endings[p.id] = meta.endings[p.id] || Date.now(); save();
    return `<div class="endcard"><div class="n">${t('ending')} ${idx} / ${B.endList.length}</div><b>${h(sub(p.title))}</b><div style="font-size:.85em">${stats()} · ${t('played')} ${st.n}</div></div>` +
      `<button class="big pink" id="bAlbumE">${t('toAlbum')}</button><button class="big" id="bTitleE">${t('toTitle')}</button>`;
  }
  function flash(color) { const e = document.createElement('div'); e.className = 'flash'; e.style.background = color; document.body.appendChild(e); setTimeout(() => e.remove(), 900); }
  function bind(p) {
    document.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); tts(b.dataset.say); });
    document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
      const i = +b.dataset.q;
      if (st.tried == null || st.triedPage !== p.id) { st.tried = 0; st.triedPage = p.id; }
      if (i === 0) {
        b.classList.add('good'); document.querySelectorAll('[data-q]').forEach(x => x.disabled = true);
        st.tot++; if (st.tried === 0) st.ok++;
        st.solved[p.id] = 1; (p.w || []).forEach(w => meta.vocab[w[0]] = [w[1], p.id]);
        save(); toast(t('right'), 900); setTimeout(render, 650);
      } else {
        st.tried++; b.classList.add('bad'); b.disabled = true;
        toast(t('wrong') + (p.w && p.w[0] ? ` · ${t('hint')}: ${plain(p.w[0][0])} = ${p.w[0][1]}` : ''), 2600);
      }
    });
    document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      const ok = +b.dataset.s === 0;
      st.spell[p.id] = ok ? 'ok' : 'ng'; st.sp[ok ? 'ok' : 'ng']++;
      meta.vocab[p.s.a] = [p.s.ko, p.id];
      save(); flash(ok ? '#fff6b0' : '#8a9ab0'); tts(speakText(p.s.a), true); render();
      const c = document.querySelector('.spell'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    document.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
      const ok = +b.dataset.b === 0, res = st.spell[p.id] || (st.spell[p.id] = []), r = p.s.rounds[res.length];
      res.push(ok ? 1 : 0); st.sp[ok ? 'ok' : 'ng']++; meta.vocab[r.a] = [r.ako, p.id];
      save(); flash(ok ? '#fff6b0' : '#ff8a8a'); tts(speakText(r.a), true); toast(ok ? t('battleOk') : t('battleNg'), 900); render();
      const c = document.querySelector('.battle'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    document.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
      const ok = +b.dataset.w === 0;
      st.spell[p.id] = ok ? 'ok' : 'ng'; st.sp[ok ? 'ok' : 'ng']++; meta.vocab[p.s.a] = [p.s.ko, p.id]; meta.vocab[p.s.req[0]] = [p.s.req[1], p.id];
      save(); flash(ok ? '#fff6b0' : '#8a9ab0'); tts(speakText(p.s.a), true); render();
      const c = document.querySelector('.wish'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => choose(p, +b.dataset.r, b));
    const n = $('#bNext'); if (n) n.onclick = () => next(p);
    const a = $('#bAlbumE'); if (a) a.onclick = album;
    const tt = $('#bTitleE'); if (tt) tt.onclick = () => { localStorage.removeItem(KEY); titleScreen(); };
  }
  function applyFx(fx) {
    if (!fx) return;
    fx.split(/\s+/).forEach(tok => {
      let m;
      if ((m = tok.match(new RegExp('^(' + LRE + ')(-?\\d+)$')))) st.aff[m[1]] += +m[2];
      else if ((m = tok.match(new RegExp('^' + FRE + '(-?\\d+)$')))) st.fl[m[1]] += +m[2];
      else if ((m = tok.match(/^br:([AB])$/))) st.br = m[1];
      else if ((m = tok.match(/^fin:([klr])$/))) st.fin = m[1];
      else if ((m = tok.match(/^route:(\w+)$/))) st.route = m[1];
      else if (tok === 'mg') st.mg = 1;
    });
  }
  function choose(p, i, btn) {
    const r = p.r[i];
    applyFx(r[2]); st.chosen[p.id] = i; st.reacted = 1; save();
    if (r[2] && new RegExp(LRE + '\\d').test(r[2])) { const rect = btn.getBoundingClientRect(); const e = document.createElement('div'); e.className = 'heartpop'; e.textContent = '💗'; e.style.left = (rect.left + rect.width / 2 - 15) + 'px'; e.style.top = rect.top + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 1000); }
    render();
    const c = document.querySelector('.react'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function next(p) {
    st.reacted = 0;
    let to;
    if (p.s) to = (p.s.kind === 'b' ? battleWin(p) : st.spell[p.id] === 'ok') ? p.s.ok : p.s.ng;
    else {
      const i = st.chosen[p.id];
      const r = p.r && i != null ? p.r[i] : null;
      to = (r && r[4]) || B.seq[p.id];
    }
    if (to === 'ROUTE') to = routeStart();
    if (to === 'END') to = resolveEnding();
    if (!to) { titleScreen(); return; }
    goPage(to);
  }
  function routeStart() {
    let r = st.route;
    if (!r || r === 'auto') { r = LI.slice().sort((a, b) => st.aff[b] - st.aff[a] || rnd(st.seed, a) - rnd(st.seed, b))[0]; st.route = r; }
    return B.routeStart[r];
  }
  function resolveEnding() { return B.resolve(st, salt => rnd(st.seed, salt)); }
  // ===== 목록 화면 =====
  function listScreen(title, html) { listScreen.fromReader = !!(st && $('#reader').classList.contains('on')) || (listScreen.fromReader && $('#listScr').classList.contains('on')); $('#lBack').textContent = '← ' + t('back'); $('#lBody').innerHTML = `<div class="sec" style="font-size:1.2em">${h(title)}</div>` + html; show('listScr'); }
  function album() {
    let s = '';
    B.endGroups.forEach(g => {
      s += `<div class="sec">${h(g.name)}</div><div class="list">` + g.ids.map(id => {
        const p = B.pages[id], got = meta.endings[id], n = B.endList.indexOf(id) + 1;
        return `<div class="li ${got ? '' : 'off'}"><div class="num">${n}</div><div>${got ? h(sub(p.title)) : t('locked') + (p.hint ? ` · ${h(p.hint)}` : '')}</div></div>`;
      }).join('') + `</div>`;
    });
    listScreen(`${t('album')} ${Object.keys(meta.endings).filter(k => B.pages[k]).length}/${B.endList.length}`, s);
  }
  function vocab() {
    const ks = Object.keys(meta.vocab);
    const s = `<div class="list">` + (ks.length ? ks.map(k => `<div class="li"><b class="ja" style="font-size:1.2em">${ja(k)}</b><span>${h(meta.vocab[k][0])}</span><button class="spk" data-say="${h(speakText(k))}">🔊</button></div>`).join('') : `<div class="li">-</div>`) + `</div>`;
    listScreen(`${t('vocab')} ${ks.length}`, s);
    document.querySelectorAll('[data-say]').forEach(b => b.onclick = () => tts(b.dataset.say));
  }
  function chapters() {
    let s = '<div class="list">';
    B.chOrder.forEach(id => {
      const ch = B.chap[id], got = meta.snaps[id];
      s += `<div class="li ${got ? '' : 'off'}"><div>${h(B.chNum[ch] || '')} · <b>${h(B.chName[ch])}</b></div>${got ? `<button class="opt" style="width:auto;margin:0" data-ch="${id}">▶</button>` : ''}</div>`;
    });
    listScreen(t('chapters'), s + '</div>');
    document.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => {
      const snap = JSON.parse(JSON.stringify(meta.snaps[b.dataset.ch])); snap.name = ($('#tName').value || '').trim() || snap.name;
      st = snap; st.n--; st.seed = (Math.random() * 1e9) >>> 0; goPage(b.dataset.ch);
    });
  }
  function settings() {
    const fsz = [14, 16, 18, 20], rates = [0.7, 0.9, 1.1];
    const box = $('#mBox');
    box.innerHTML = `<h3>${t('settings')}</h3>` +
      `<div>${t('textSize')}</div><div class="seg">${fsz.map(f => `<button data-f="${f}" class="${meta.set.fs === f ? 'on' : ''}" style="font-size:${f}px">가</button>`).join('')}</div>` +
      `<div>${t('furi')}</div><div class="seg"><button data-fu="1" class="${meta.set.furi ? 'on' : ''}">${t('on')}</button><button data-fu="0" class="${meta.set.furi ? '' : 'on'}">${t('off')}</button></div>` +
      `<div>${t('ttsRate')}</div><div class="seg">${rates.map(r => `<button data-rt="${r}" class="${meta.set.rate === r ? 'on' : ''}">${r}×</button>`).join('')}</div>` +
      `<button class="big" id="sReset" style="box-shadow:none;background:#ffe0e0">${t('reset')}</button>` +
      (window.Android ? `<button class="big" id="sQuit" style="box-shadow:none;background:#eee">${t('quit')}</button>` : '') +
      `<button class="big pink" id="sClose">${t('close')}</button>`;
    $('#modal').classList.add('on');
    box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { meta.set.fs = +b.dataset.f; applySet(); save(); settings(); });
    box.querySelectorAll('[data-fu]').forEach(b => b.onclick = () => { meta.set.furi = +b.dataset.fu; save(); settings(); if ($('#reader').classList.contains('on')) render(); });
    box.querySelectorAll('[data-rt]').forEach(b => b.onclick = () => { meta.set.rate = +b.dataset.rt; save(); settings(); tts('こんにちは'); });
    $('#sReset').onclick = () => { if (confirm(t('resetQ'))) { localStorage.removeItem(KEY); localStorage.removeItem(MKEY); meta = { endings: {}, vocab: {}, snaps: {}, set: { fs: 16, rate: 0.9, furi: 1 }, seen: {} }; save(); closeModal(); titleScreen(); } };
    if ($('#sQuit')) $('#sQuit').onclick = () => Android.exit();
    $('#sClose').onclick = closeModal;
  }
  function readerMenu() {
    const box = $('#mBox');
    box.innerHTML = `<h3>${t('menu')}</h3><div style="margin-bottom:10px">${h(st.name)} · ${stats()}</div>` +
      `<button class="big" id="mTitle" style="box-shadow:none;background:#f1e8f8">${t('toTitle')}</button><button class="big" id="mOp" style="box-shadow:none;background:#f1e8f8">🎬 ${t('opening')}</button><button class="big" id="mVocab" style="box-shadow:none;background:#f1e8f8">${t('vocab')}</button><button class="big" id="mSet" style="box-shadow:none;background:#f1e8f8">${t('settings')}</button><button class="big pink" id="mClose">${t('close')}</button>`;
    $('#modal').classList.add('on');
    $('#mTitle').onclick = () => { closeModal(); titleScreen(); };
    $('#mVocab').onclick = () => { closeModal(); vocab(); };
    $('#mOp').onclick = () => { closeModal(); window.OP.play(meta, sub, ja, speakText, tts, () => { save(); render(); }); };
    $('#mSet').onclick = () => settings();
    $('#mClose').onclick = closeModal;
  }
  function closeModal() { $('#modal').classList.remove('on'); }
  function applySet() { document.documentElement.style.setProperty('--fs', meta.set.fs + 'px'); }
  // ===== 시작 =====
  $('#bNew').onclick = startNew;
  $('#bCont').onclick = () => { const s = load(KEY); if (!s || !B.pages[s.page]) { toast(t('noSave')); return; } st = s; render(); };
  $('#bOp').onclick = () => window.OP.play(meta, sub, ja, speakText, tts, () => { save(); titleScreen(); });
  $('#bAlbum').onclick = album; $('#bVocab').onclick = vocab; $('#bSet').onclick = settings; $('#bCh').onclick = chapters;
  $('#lBack').onclick = () => { if (st && listScreen.fromReader) { listScreen.fromReader = false; render(); } else titleScreen(); };
  $('#rMenu').onclick = readerMenu;
  $('#modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
  window.__back = () => {
    if (window.OP && window.OP.on()) return window.OP.stop();
    if ($('#modal').classList.contains('on')) return closeModal();
    if ($('#listScr').classList.contains('on')) return $('#lBack').onclick();
    if ($('#reader').classList.contains('on')) return titleScreen();
    if (window.Android) Android.exit();
  };
  applySet();
  titleScreen();
  if (!meta.opSeen) { meta.opSeen = 1; save(); window.OP.play(meta, sub, ja, speakText, tts, () => { save(); titleScreen(); }); }
  // 테스트용 손잡이
  window.__G = { get st() { return st; }, set st(v) { st = v; }, meta: () => meta, titleScreen, render, goPage, next, choose, startNew, album, vocab, chapters, settings, applyFx, resolveEnding, newState };
})();
