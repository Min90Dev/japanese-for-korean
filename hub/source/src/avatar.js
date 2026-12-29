// 캐릭터 꾸미기(DIY): 부위별 선택지로 SVG 한 장을 그린다. 그림은 모두 이 파일에서 직접 그린 단순 도형(외부 그림·글꼴 없음).
(function () {
  const SKIN = { s1: '#ffe0c7', s2: '#f5c9a6', s3: '#d9a47f', s4: '#a8755a' };
  const HAIRC = { black: '#2d2a32', brown: '#6d4c41', blonde: '#e6b85c', pink: '#f48fb1', silver: '#cfd8dc', blue: '#5c6bc0', mint: '#80cbc4' };
  // 옷: 몸통 색 + 덧그림
  const OUT = {
    tee: { c: '#7ec8e3', d: c => `<path d="M86 152 Q100 166 114 152" fill="none" stroke="#fff" stroke-width="4"/>` },
    hoodie: { c: '#f4a6a6', d: () => `<path d="M70 156 Q100 176 130 156 Q120 146 100 146 Q80 146 70 156Z" fill="#e88f8f"/><line x1="92" y1="166" x2="90" y2="190" stroke="#fff" stroke-width="3"/><line x1="108" y1="166" x2="110" y2="190" stroke="#fff" stroke-width="3"/>` },
    dress: { c: '#b39ddb', d: () => `<path d="M80 150 L100 168 L120 150 L112 148 L100 158 L88 148Z" fill="#fff"/><circle cx="100" cy="180" r="3" fill="#fff"/><circle cx="100" cy="194" r="3" fill="#fff"/>` },
    kimono: { c: '#c0392b', d: () => `<path d="M82 148 L104 196 M118 148 L96 196" stroke="#fff" stroke-width="6" fill="none"/><rect x="52" y="190" width="96" height="14" fill="#f1c40f"/><circle cx="70" cy="170" r="4" fill="#f5b7b1"/><circle cx="130" cy="176" r="4" fill="#f5b7b1"/>` },
    yukata: { c: '#34495e', d: () => `<path d="M84 148 L104 194 M116 148 L96 194" stroke="#ecf0f1" stroke-width="5" fill="none"/><rect x="52" y="190" width="96" height="13" fill="#e67e22"/><g fill="#ecf0f1" opacity=".55"><circle cx="66" cy="172" r="5"/><circle cx="136" cy="168" r="5"/><circle cx="74" cy="210" r="5"/><circle cx="128" cy="212" r="5"/></g>` },
    detective: { c: '#8d6e63', d: () => `<path d="M88 150 L100 176 L112 150" fill="#f5f5f5"/><path d="M80 150 L96 186 L86 200 M120 150 L104 186 L114 200" stroke="#5d4037" stroke-width="4" fill="none"/><circle cx="100" cy="196" r="3" fill="#3e2723"/><circle cx="100" cy="210" r="3" fill="#3e2723"/>` },
    space: { c: '#eceff1', d: () => `<path d="M72 152 Q100 166 128 152" fill="none" stroke="#90a4ae" stroke-width="6"/><rect x="84" y="176" width="32" height="22" rx="4" fill="#546e7a"/><circle cx="92" cy="187" r="3" fill="#ff5252"/><circle cx="100" cy="187" r="3" fill="#ffd740"/><circle cx="108" cy="187" r="3" fill="#69f0ae"/>` },
    chef: { c: '#fafafa', d: () => `<path d="M84 150 L100 166 L116 150 L108 172 L100 166 L92 172Z" fill="#e53935"/><g fill="#9e9e9e"><circle cx="90" cy="184" r="3"/><circle cx="110" cy="184" r="3"/><circle cx="90" cy="200" r="3"/><circle cx="110" cy="200" r="3"/></g>` },
    suit: { c: '#2c3e50', d: () => `<path d="M86 150 L100 178 L114 150Z" fill="#fff"/><path d="M97 158 L103 158 L105 186 L100 192 L95 186Z" fill="#e74c3c"/>` },
    hero: { c: '#95a5a6', back: '<path d="M58 156 L36 222 L164 222 L142 156Z" fill="#c0392b"/>', d: () => `<path d="M70 162 Q100 150 130 162 L124 202 Q100 212 76 202Z" fill="#bdc3c7" stroke="#7f8c8d" stroke-width="3"/><path d="M100 168 L106 182 L100 196 L94 182Z" fill="#f1c40f"/>` },
    shrine: { c: '#fdfefe', d: () => `<path d="M84 148 L104 192 M116 148 L96 192" stroke="#e74c3c" stroke-width="4" fill="none"/><path d="M50 196 L150 196 L154 222 L46 222Z" fill="#c0392b"/>` },
    cathood: { c: '#f8c291', ears: 1, d: () => `<path d="M70 156 Q100 176 130 156 Q120 146 100 146 Q80 146 70 156Z" fill="#e5a46a"/><path d="M86 196 Q100 206 114 196" fill="none" stroke="#fff" stroke-width="3"/>` },
    conductor: { c: '#283593', d: () => `<path d="M88 150 L100 170 L112 150" fill="#fff"/><g fill="#ffd54f"><circle cx="92" cy="182" r="3.5"/><circle cx="108" cy="182" r="3.5"/><circle cx="92" cy="198" r="3.5"/><circle cx="108" cy="198" r="3.5"/></g><rect x="62" y="168" width="14" height="6" fill="#ffd54f"/>` },
  };
  const HEAD = {
    none: '',
    ribbon: c => `<g transform="translate(128 54) rotate(18)"><path d="M0 0 L-18 -10 L-18 10Z M0 0 L18 -10 L18 10Z" fill="#e53935"/><circle r="5" fill="#b71c1c"/></g>`,
    flower: () => `<g transform="translate(70 58)">${[0, 72, 144, 216, 288].map(a => `<circle cx="${Math.cos(a * Math.PI / 180) * 7}" cy="${Math.sin(a * Math.PI / 180) * 7}" r="6" fill="#f8bbd0"/>`).join('')}<circle r="4.5" fill="#ffd54f"/></g>`,
    catEars: c => `<path d="M62 64 L66 30 L90 52Z M138 64 L134 30 L110 52Z" fill="${c}"/><path d="M68 58 L70 40 L84 52Z M132 58 L130 40 L116 52Z" fill="#f8bbd0"/>`,
    crown: () => `<path d="M76 50 L80 26 L92 40 L100 22 L108 40 L120 26 L124 50Z" fill="#ffd54f" stroke="#f9a825" stroke-width="2"/><circle cx="100" cy="36" r="3" fill="#e91e63"/>`,
    headphones: () => `<path d="M54 96 Q54 42 100 42 Q146 42 146 96" fill="none" stroke="#455a64" stroke-width="7"/><rect x="44" y="86" width="16" height="26" rx="6" fill="#ef5350"/><rect x="140" y="86" width="16" height="26" rx="6" fill="#ef5350"/>`,
    starPin: () => `<path d="M128 52 l4 9 10 1 -8 6 3 10 -9 -5 -9 5 3 -10 -8 -6 10 -1z" fill="#ffd54f" stroke="#f9a825" stroke-width="1.5"/>`,
    beret: () => `<ellipse cx="96" cy="52" rx="44" ry="15" fill="#c62828"/><circle cx="96" cy="38" r="4" fill="#c62828"/>`,
    strawHat: () => `<ellipse cx="100" cy="58" rx="62" ry="14" fill="#f3d27a"/><path d="M70 58 Q72 26 100 26 Q128 26 130 58Z" fill="#f3d27a"/><rect x="70" y="48" width="60" height="8" fill="#e53935"/>`,
    conductorCap: () => `<path d="M64 60 Q66 34 100 32 Q134 34 136 60Z" fill="#283593"/><rect x="62" y="56" width="76" height="8" rx="3" fill="#1a237e"/><circle cx="100" cy="46" r="5" fill="#ffd54f"/>`,
  };
  const FACE = {
    none: '',
    blush: () => `<ellipse cx="78" cy="110" rx="8" ry="5" fill="#ff8a80" opacity=".6"/><ellipse cx="122" cy="110" rx="8" ry="5" fill="#ff8a80" opacity=".6"/>`,
    roundGlasses: () => `<g fill="none" stroke="#5d4037" stroke-width="3"><circle cx="84" cy="98" r="11"/><circle cx="116" cy="98" r="11"/><path d="M95 98 L105 98"/></g>`,
    sunglasses: () => `<g fill="#263238"><rect x="70" y="90" width="26" height="16" rx="6"/><rect x="104" y="90" width="26" height="16" rx="6"/></g><path d="M96 96 L104 96" stroke="#263238" stroke-width="3"/>`,
  };
  function eyes(k) {
    if (k === 'smile') return `<g fill="none" stroke="#3e2723" stroke-width="3.5" stroke-linecap="round"><path d="M76 100 Q84 92 92 100"/><path d="M108 100 Q116 92 124 100"/></g>`;
    if (k === 'sparkle') return `<g><ellipse cx="84" cy="98" rx="7" ry="9" fill="#3e2723"/><ellipse cx="116" cy="98" rx="7" ry="9" fill="#3e2723"/><circle cx="86" cy="95" r="2.6" fill="#fff"/><circle cx="118" cy="95" r="2.6" fill="#fff"/></g>`;
    return `<g fill="#3e2723"><circle cx="84" cy="98" r="5"/><circle cx="116" cy="98" r="5"/></g>`;
  }
  function hairBack(st, c) {
    if (st === 'long') return `<path d="M54 92 Q50 160 66 178 L134 178 Q150 160 146 92 Q140 40 100 40 Q60 40 54 92Z" fill="${c}"/>`;
    if (st === 'bob') return `<path d="M52 96 Q50 130 62 136 L138 136 Q150 130 148 96 Q142 42 100 42 Q58 42 52 96Z" fill="${c}"/>`;
    if (st === 'ponytail') return `<path d="M140 70 Q176 86 160 150 Q150 120 136 98Z" fill="${c}"/><circle cx="141" cy="70" r="7" fill="#e53935"/>`;
    if (st === 'buns') return `<circle cx="66" cy="54" r="17" fill="${c}"/><circle cx="134" cy="54" r="17" fill="${c}"/>`;
    return '';
  }
  function hairFront(st, c) {
    const top = `<path d="M56 96 Q54 44 100 44 Q146 44 144 96 Q134 70 112 66 Q104 76 88 72 Q70 76 56 96Z" fill="${c}"/>`;
    if (st === 'short') return `<path d="M54 98 Q50 40 100 40 Q150 40 146 98 Q140 66 118 62 Q100 72 80 64 Q62 70 54 98Z" fill="${c}"/>`;
    return top;
  }
  function svg(a, opt) {
    a = Object.assign({ skin: 's1', hair: 'bob', hairC: 'black', eyes: 'dot', out: 'tee', head: 'none', face: 'none', hand: '' }, a || {});
    const sk = SKIN[a.skin] || SKIN.s1, hc = HAIRC[a.hairC] || HAIRC.black, o = OUT[a.out] || OUT.tee;
    const head = HEAD[a.head] ? HEAD[a.head](hc) : '', face = FACE[a.face] ? FACE[a.face]() : '';
    const ears = o.ears ? HEAD.catEars(o.c) : '';
    const hand = a.hand ? `<circle cx="160" cy="198" r="22" fill="#fff" opacity=".85"/><text x="160" y="207" font-size="26" text-anchor="middle">${a.hand}</text>` : '';
    const bg = opt && opt.bg ? `<rect width="200" height="220" rx="18" fill="${opt.bg}"/>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" class="${(opt && opt.cls) || 'ava'}">${bg}${o.back || ''}${hairBack(a.hair, hc)}` +
      `<rect x="90" y="128" width="20" height="24" fill="${sk}"/><path d="M48 222 Q50 158 100 148 Q150 158 152 222Z" fill="${o.c}"/>${o.d(o.c)}` +
      `${ears}<circle cx="100" cy="94" r="44" fill="${sk}"/><circle cx="57" cy="100" r="7" fill="${sk}"/><circle cx="143" cy="100" r="7" fill="${sk}"/>` +
      `${eyes(a.eyes)}<path d="M92 116 Q100 123 108 116" fill="none" stroke="#c2185b" stroke-width="3" stroke-linecap="round"/>${hairFront(a.hair, hc)}${face}${head}${hand}</svg>`;
  }
  window.AVA = { svg, SKIN, HAIRC, OUT, HEAD, FACE };
})();
