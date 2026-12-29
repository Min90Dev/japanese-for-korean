// 만화 그림: 인물 상반신과 배경을 SVG로 그린다. 모든 인물·디자인은 창작.
(function () {
  const SKIN = '#ffe3cf', SKIN2 = '#f2c4a8', LINE = '#3a2a3a';
  // hair: 모양, hc: 머리색, oc: 옷색, ac: 포인트색, eye: 눈동자색, acc: 장식, big: 근육 체격
  const C = window.GAME.C; // 인물 표: 게임마다 src/js/game.js에 있다
  let SK = SKIN, SK2 = SKIN2; // 인물마다 피부색(c.skin)을 바꿀 수 있다
  const esc = s => s;
  function hairBack(st, c) {
    switch (st) {
      case 'long': return `<path d="M-62,-160 C-70,-240 70,-240 62,-160 L70,-40 C40,-20 -40,-20 -70,-40 Z" fill="${c}"/>`;
      case 'priest': return `<path d="M-58,-170 C-66,-235 66,-235 58,-170 L56,-70 C44,-60 -44,-60 -56,-70 Z" fill="${c}"/>`;
      case 'idol': return `<path d="M-60,-160 C-66,-232 66,-232 60,-160 L58,-112 L-58,-112 Z" fill="${c}"/>`;
      case 'king': return `<path d="M-58,-165 C-64,-232 64,-232 58,-165 L60,-120 L-60,-120 Z" fill="${c}"/>`;
      case 'ronin': return `<path d="M-60,-165 C-68,-236 68,-236 60,-165 L64,-96 L40,-110 L52,-60 L20,-92 L0,-70 L-20,-92 L-52,-60 L-40,-110 L-64,-96 Z" fill="${c}"/>`;
      case 'updo': return `<circle cx="0" cy="-226" r="40" fill="${c}"/><ellipse cx="-56" cy="-196" rx="22" ry="30" fill="${c}"/><ellipse cx="56" cy="-196" rx="22" ry="30" fill="${c}"/><path d="M-56,-165 C-62,-226 62,-226 56,-165 L54,-128 L-54,-128 Z" fill="${c}"/>`;
      case 'hood': return `<path d="M-78,-150 C-84,-250 84,-250 78,-150 L86,-60 L-86,-60 Z" fill="${c}"/>`;
      default: return `<path d="M-56,-165 C-62,-228 62,-228 56,-165 L54,-130 L-54,-130 Z" fill="${c}"/>`;
    }
  }
  function hairFront(st, c) {
    switch (st) {
      case 'long': return `<path d="M-56,-170 C-50,-222 50,-222 56,-170 C40,-190 20,-172 4,-196 C-10,-176 -34,-190 -56,-170 Z" fill="${c}"/>`;
      case 'prince': return `<path d="M-58,-160 C-62,-226 60,-232 58,-162 C46,-196 20,-178 -6,-206 C-14,-176 -40,-192 -58,-160 Z" fill="${c}"/><path d="M-6,-206 C10,-214 30,-214 40,-200" stroke="#fff6" stroke-width="4" fill="none"/>`;
      case 'priest': return `<path d="M-56,-162 C-58,-226 58,-226 56,-162 C40,-184 16,-182 0,-200 C-16,-182 -40,-184 -56,-162 Z" fill="${c}"/>`;
      case 'spiky': return `<path d="M-60,-158 L-74,-196 L-46,-196 L-50,-232 L-20,-212 L-6,-248 L12,-214 L42,-236 L40,-200 L72,-200 L58,-158 C40,-182 18,-170 0,-188 C-18,-170 -40,-182 -60,-158 Z" fill="${c}"/>`;
      case 'idol': return `<path d="M-60,-150 C-66,-226 62,-236 60,-160 C50,-176 44,-150 36,-168 C20,-196 -10,-186 -30,-200 C-40,-176 -54,-178 -60,-150 Z" fill="${c}"/><path d="M-60,-150 C-70,-130 -64,-110 -58,-104 L-54,-150 Z" fill="${c}"/>`;
      case 'bowl': return `<path d="M-60,-150 C-64,-232 64,-232 60,-150 L60,-168 L-60,-168 Z" fill="${c}"/>`;
      case 'king': return `<path d="M-58,-160 C-60,-224 60,-224 58,-160 C30,-186 -30,-186 -58,-160 Z" fill="${c}"/>`;
      case 'mage': return `<path d="M-58,-160 C-60,-222 60,-222 58,-160 C40,-176 20,-196 0,-198 C-20,-196 -40,-176 -58,-160 Z" fill="${c}"/><path d="M-12,-206 L12,-206 L16,-226 L4,-246 L-4,-246 L-16,-226 Z" fill="${c}" stroke="${LINE}" stroke-width="2"/><path d="M-14,-212 L14,-212" stroke="#fff" stroke-width="3"/>`;
      case 'ronin': return `<path d="M-60,-150 L-70,-190 L-44,-184 L-40,-226 L-14,-202 L0,-236 L14,-204 L40,-226 L44,-184 L70,-190 L60,-150 C44,-176 20,-160 6,-182 C-6,-160 -36,-178 -60,-150 Z" fill="${c}"/><path d="M-30,-190 L-36,-130 M34,-190 L40,-136" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
      case 'updo': return `<path d="M-56,-156 C-62,-228 62,-228 56,-156 C52,-174 40,-186 22,-184 C10,-200 -8,-198 -18,-182 C-34,-190 -50,-180 -56,-156 Z" fill="${c}"/>`;
      case 'hood': return `<path d="M-70,-150 C-70,-236 70,-236 70,-150 C60,-196 -60,-196 -70,-150 Z" fill="${c}"/><path d="M-40,-178 C-20,-196 20,-196 40,-178 C24,-170 -24,-170 -40,-178Z" fill="#111a"/>`;
      default: return `<path d="M-56,-164 C-58,-224 58,-224 56,-164 C40,-188 -10,-176 -24,-196 C-34,-178 -46,-184 -56,-164 Z" fill="${c}"/>`;
    }
  }
  function eyes(emo, col) {
    const L = -22, R = 22, Y = -142;
    const oval = (x) => `<ellipse cx="${x}" cy="${Y}" rx="9" ry="13" fill="${col}"/><ellipse cx="${x}" cy="${Y + 3}" rx="5" ry="7" fill="#1a1020"/><circle cx="${x + 3}" cy="${Y - 5}" r="3.5" fill="#fff"/><path d="M${x - 12},${Y - 13} Q${x},${Y - 19} ${x + 12},${Y - 13}" stroke="${LINE}" stroke-width="3" fill="none"/>`;
    const arc = (x) => `<path d="M${x - 10},${Y + 2} Q${x},${Y - 10} ${x + 10},${Y + 2}" stroke="${LINE}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    const brow = (dir) => `<path d="M${L - 12},${Y - 24 + dir * 5} L${L + 8},${Y - 24 - dir * 5}" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/><path d="M${R + 12},${Y - 24 + dir * 5} L${R - 8},${Y - 24 - dir * 5}" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`;
    switch (emo) {
      case 'h': return arc(L) + arc(R);
      case 'a': return oval(L) + oval(R) + brow(-1);
      case 's': return oval(L) + oval(R) + brow(1) + `<path d="M${R + 6},${Y + 12} q4,10 0,16 q-4,-6 0,-16" fill="#7cc6ff"/>`;
      case 'o': return `<circle cx="${L}" cy="${Y}" r="11" fill="#fff" stroke="${LINE}" stroke-width="3"/><circle cx="${L}" cy="${Y}" r="3" fill="#111"/><circle cx="${R}" cy="${Y}" r="11" fill="#fff" stroke="${LINE}" stroke-width="3"/><circle cx="${R}" cy="${Y}" r="3" fill="#111"/>`;
      case 'c': return `<path d="M${L - 11},${Y - 2} L${L + 10},${Y - 2}" stroke="${LINE}" stroke-width="4"/><path d="M${R - 10},${Y - 2} L${R + 11},${Y - 2}" stroke="${LINE}" stroke-width="4"/><ellipse cx="${L}" cy="${Y + 4}" rx="7" ry="5" fill="${col}"/><ellipse cx="${R}" cy="${Y + 4}" rx="7" ry="5" fill="${col}"/>`;
      case 'cry': return `<path d="M${L - 10},${Y} Q${L},${Y + 6} ${L + 10},${Y}" stroke="${LINE}" stroke-width="4" fill="none"/><path d="M${R - 10},${Y} Q${R},${Y + 6} ${R + 10},${Y}" stroke="${LINE}" stroke-width="4" fill="none"/><path d="M${L - 4},${Y + 6} L${L - 8},${Y + 40} L${L + 2},${Y + 40} Z M${R + 4},${Y + 6} L${R + 8},${Y + 40} L${R - 2},${Y + 40} Z" fill="#7cc6ff"/>` + brow(1);
      default: return oval(L) + oval(R);
    }
  }
  function mouth(emo) {
    const Y = -106;
    switch (emo) {
      case 'h': return `<path d="M-14,${Y - 4} Q0,${Y + 14} 14,${Y - 4} Z" fill="#c0395a" stroke="${LINE}" stroke-width="2.5"/>`;
      case 'a': return `<path d="M-12,${Y + 4} Q0,${Y - 6} 12,${Y + 4}" stroke="${LINE}" stroke-width="3.5" fill="none"/><path d="M-30,${Y - 70} l10,-6 m-6,10 l8,-12" stroke="#e03030" stroke-width="3"/>`;
      case 's': case 'cry': return `<path d="M-10,${Y + 2} Q-5,${Y - 4} 0,${Y + 2} Q5,${Y - 4} 10,${Y + 2}" stroke="${LINE}" stroke-width="3" fill="none"/>`;
      case 'o': return `<ellipse cx="0" cy="${Y}" rx="7" ry="10" fill="#7a2030" stroke="${LINE}" stroke-width="2.5"/>`;
      case 'c': return `<path d="M-10,${Y} Q4,${Y + 6} 14,${Y - 6}" stroke="${LINE}" stroke-width="3" fill="none"/>`;
      case 'b': return `<path d="M-6,${Y} Q0,${Y + 4} 6,${Y}" stroke="${LINE}" stroke-width="3" fill="none"/>`;
      default: return `<path d="M-9,${Y - 2} Q0,${Y + 6} 9,${Y - 2}" stroke="${LINE}" stroke-width="3" fill="none"/>`;
    }
  }
  function body(c) {
    const w = 70 + c.big * 14, oc = c.oc, ac = c.ac;
    if (c.kimono) { // 기모노: 겹친 깃 + 허리띠
      let k = `<path d="M${-w},0 C${-w},-40 ${-w + 6},-62 ${-w * 0.55},-70 L-20,-84 L20,-84 L${w * 0.55},-70 C${w - 6},-62 ${w},-40 ${w},0 Z" fill="${oc}" stroke="${LINE}" stroke-width="3"/>`;
      k += `<rect x="-14" y="-98" width="28" height="22" fill="${SK2}"/><path d="M-20,-84 L0,-60 L20,-84 Z" fill="${SK}"/>`;
      k += `<path d="M-24,-86 L-12,-86 L18,-26 L6,-26 Z" fill="${c.inner || '#fff'}" stroke="${LINE}" stroke-width="2"/><path d="M24,-86 L12,-86 L-4,-52 L4,-44 Z" fill="${c.inner || '#fff'}" stroke="${LINE}" stroke-width="2"/>`;
      if (c.pat) for (let i = 0; i < 6; i++) k += `<circle cx="${-w * 0.7 + (i % 3) * w * 0.25 + (i > 2 ? w * 0.9 : 0)}" cy="${-56 + (i % 2) * 24}" r="5" fill="${c.pat}" opacity=".8"/>`;
      k += `<rect x="${-w + 4}" y="-24" width="${w * 2 - 8}" height="18" fill="${ac}" stroke="${LINE}" stroke-width="2.5"/>`;
      return k;
    }
    let s = `<path d="M${-w},0 C${-w},-40 ${-w + 6},-62 ${-w * 0.55},-70 L-20,-84 L20,-84 L${w * 0.55},-70 C${w - 6},-62 ${w},-40 ${w},0 Z" fill="${oc}" stroke="${LINE}" stroke-width="3"/>`;
    s += `<rect x="-14" y="-98" width="28" height="22" fill="${SK2}"/>`;
    s += `<path d="M-22,-84 L0,-56 L22,-84" fill="${SK}" stroke="${LINE}" stroke-width="2.5"/>`;
    if (c.big) s += `<path d="M-38,-40 Q-20,-30 -4,-40 M38,-40 Q20,-30 4,-40" stroke="${LINE}55" stroke-width="3" fill="none"/>`;
    if (c.big > 1) s += `<path d="M${-w + 8},-48 Q${-w + 24},-66 ${-w + 40},-58 M${w - 8},-48 Q${w - 24},-66 ${w - 40},-58" stroke="${LINE}55" stroke-width="3" fill="none"/>`;
    s += `<path d="M${-w * 0.55},-70 L-20,-84 L-12,-60 Z M${w * 0.55},-70 L20,-84 L12,-60 Z" fill="${ac}" opacity=".85"/>`;
    return s;
  }
  function acc(c) {
    switch (c.acc) {
      case 'crown': return `<path d="M-30,-212 L-24,-240 L-10,-222 L0,-246 L10,-222 L24,-240 L30,-212 Z" fill="#ffd700" stroke="${LINE}" stroke-width="2.5"/><circle cx="0" cy="-226" r="4" fill="#e0304a"/>`;
      case 'bigcrown': return `<path d="M-44,-204 L-40,-250 L-18,-226 L0,-262 L18,-226 L40,-250 L44,-204 Z" fill="#ffd700" stroke="${LINE}" stroke-width="3"/><circle cx="0" cy="-222" r="6" fill="#2f6bd8"/><path d="M-34,-100 Q0,-60 34,-100 Q20,-80 0,-78 Q-20,-80 -34,-100Z" fill="#8a5a2b"/>`;
      case 'darkcrown': return `<path d="M-30,-214 L-22,-240 L-8,-224 L0,-252 L8,-224 L22,-240 L30,-214 Z" fill="#555" stroke="#9b5cff" stroke-width="2.5"/>`;
      case 'circlet': return `<path d="M-54,-178 Q0,-196 54,-178" stroke="#c9a24a" stroke-width="5" fill="none"/><circle cx="0" cy="-189" r="6" fill="#7fb8a6" stroke="#c9a24a" stroke-width="2"/>`;
      case 'armor': return `<path d="M-108,-30 C-108,-70 -80,-80 -60,-74 L-56,-40 Z M108,-30 C108,-70 80,-80 60,-74 L56,-40 Z" fill="#b8c2cf" stroke="${LINE}" stroke-width="3"/><path d="M14,-160 l18,10" stroke="#c98a7a" stroke-width="3"/>`;
      case 'mic': return `<path d="M52,-150 Q60,-110 24,-104" stroke="#222" stroke-width="3" fill="none"/><circle cx="22" cy="-104" r="5" fill="#222"/><path d="M-62,-138 l-6,8 l8,2 z" fill="#ff5fa8"/>`;
      case 'flower': return `<g transform="translate(-46,-196)"><circle r="9" fill="#ff6f91"/><circle cx="-8" cy="-6" r="7" fill="#ffb3c6"/><circle cx="8" cy="-6" r="7" fill="#ffb3c6"/><circle cx="0" cy="8" r="7" fill="#ffb3c6"/><circle r="4" fill="#ffd36b"/></g>`;
      case 'bow': return `<path d="M-10,-86 L-26,-96 L-26,-76 Z M10,-86 L26,-96 L26,-76 Z" fill="#e05a5a"/><circle cx="0" cy="-86" r="5" fill="#c03a3a"/>`;
      case 'chef': return `<path d="M-44,-200 C-60,-250 -20,-262 -10,-240 C0,-270 40,-260 30,-236 C60,-246 64,-206 44,-200 Z" fill="#fff" stroke="${LINE}" stroke-width="3"/><rect x="-44" y="-206" width="88" height="16" fill="#fff" stroke="${LINE}" stroke-width="3"/>`;
      case 'band': return `<rect x="-58" y="-186" width="116" height="12" fill="#e03a3a"/><circle cx="-56" cy="-120" r="5" fill="#ffd700"/><circle cx="56" cy="-120" r="5" fill="#ffd700"/>`;
      case 'beard': return `<path d="M-40,-118 Q-30,-40 0,-30 Q30,-40 40,-118 Q20,-96 0,-98 Q-20,-96 -40,-118Z" fill="#fff" stroke="#ccc" stroke-width="2"/>`;
      case 'glasses': return `<circle cx="-22" cy="-142" r="15" fill="none" stroke="#333" stroke-width="3"/><circle cx="22" cy="-142" r="15" fill="none" stroke="#333" stroke-width="3"/><path d="M-7,-142 L7,-142" stroke="#333" stroke-width="3"/>`;
      case 'acorn': return `<path d="M-60,-170 C-60,-230 60,-230 60,-170 Z" fill="#8a5a2a" stroke="${LINE}" stroke-width="3"/><path d="M0,-222 l0,-16" stroke="#5a3a1a" stroke-width="5"/>`;
      case 'orb': return `<circle cx="60" cy="-30" r="22" fill="#9be7ff" opacity=".8" stroke="#fff" stroke-width="3"/><circle cx="54" cy="-36" r="6" fill="#fff"/>`;
      case 'wand': return `<path d="M-70,-150 l-6,-10 M-62,-210 q-30,-30 -6,-46 q4,24 6,46z" fill="#ffd36b"/><path d="M-90,-40 L-60,-150" stroke="#fff" stroke-width="6"/><path d="M-60,-166 l5,11 l12,1 l-9,8 l3,12 l-11,-6 l-11,6 l3,-12 l-9,-8 l12,-1z" fill="#ffd36b" stroke="#c0306a" stroke-width="2"/><path d="M-50,-200 C-70,-230 -30,-236 -40,-206 Z M50,-200 C70,-230 30,-236 40,-206 Z" fill="#ff3a8a"/><circle cx="0" cy="-70" r="9" fill="#ffd36b" stroke="#c0306a" stroke-width="2"/>`;
      case 'horns': return `<path d="M-40,-196 C-60,-226 -56,-246 -44,-256 C-46,-232 -32,-216 -26,-204 Z M40,-196 C60,-226 56,-246 44,-256 C46,-232 32,-216 26,-204 Z" fill="#e8e0d0" stroke="${LINE}" stroke-width="2.5"/>`;
      case 'bighorns': return `<path d="M-46,-190 C-90,-210 -96,-256 -70,-276 C-74,-244 -50,-226 -30,-206 Z M46,-190 C90,-210 96,-256 70,-276 C74,-244 50,-226 30,-206 Z" fill="#3a2a2a" stroke="#e04a4a" stroke-width="3"/><path d="M-30,-60 L30,-60" stroke="#e04a4a" stroke-width="4"/>`;
      case 'tiara': return `<path d="M-36,-204 L-26,-226 L-12,-210 L0,-232 L12,-210 L26,-226 L36,-204 Z" fill="#ffd700" stroke="${LINE}" stroke-width="2"/><circle cx="0" cy="-214" r="4" fill="#ff6fa8"/>`;
      case 'apron': return `<path d="M-46,0 L-40,-66 L40,-66 L46,0 Z" fill="#fff" stroke="${LINE}" stroke-width="2.5"/><path d="M-58,-186 Q0,-206 58,-186 L54,-172 Q0,-190 -54,-172Z" fill="#e05a5a"/>`;
      case 'fan': return `<g transform="translate(74,-40) rotate(-20)"><path d="M0,0 L-34,-46 A56,56 0 0 1 34,-46 Z" fill="#fff3d0" stroke="${LINE}" stroke-width="2.5"/><path d="M0,0 L-16,-52 M0,0 L0,-56 M0,0 L16,-52" stroke="#c9a24a" stroke-width="2"/><circle cx="0" cy="-34" r="7" fill="#e0304a"/></g>`;
      case 'katana': return `<path d="M-96,-4 L-40,-120" stroke="#2a2a2a" stroke-width="9" stroke-linecap="round"/><path d="M-40,-120 L-26,-150" stroke="#6a4a2a" stroke-width="8" stroke-linecap="round"/><ellipse cx="-42" cy="-116" rx="10" ry="5" transform="rotate(-62 -42 -116)" fill="#c9a24a"/><path d="M30,-150 l14,12" stroke="#c98a7a" stroke-width="3"/>`;
      case 'kumadori': return `<path d="M-44,-136 Q-30,-160 -8,-150 M44,-136 Q30,-160 8,-150 M-40,-112 Q-30,-104 -22,-114 M40,-112 Q30,-104 22,-114" stroke="#e0304a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M0,-200 l0,-14" stroke="#e0304a" stroke-width="4"/>`;
      case 'tenugui': return `<path d="M-58,-180 Q0,-196 58,-180 L58,-166 Q0,-182 -58,-166 Z" fill="#fff" stroke="#2f4f8f" stroke-width="2.5"/><path d="M-40,-182 l6,8 M-20,-186 l6,8 M0,-188 l6,8 M20,-186 l6,8 M40,-182 l6,8" stroke="#2f4f8f" stroke-width="2"/><path d="M56,-176 l20,-12 l-4,16 z" fill="#fff" stroke="#2f4f8f" stroke-width="2"/>`;
      case 'kanzashi': return `<path d="M30,-222 L70,-250" stroke="#c9a24a" stroke-width="4"/><g transform="translate(34,-220)"><circle r="8" fill="#e05a7a"/><circle cx="-8" cy="-5" r="6" fill="#ff9ab8"/><circle cx="8" cy="-5" r="6" fill="#ff9ab8"/><circle cx="0" cy="8" r="6" fill="#ff9ab8"/><circle r="3" fill="#ffd36b"/></g><path d="M40,-212 l0,24 M46,-212 l2,18" stroke="#c9a24a" stroke-width="2"/>`;
      case 'foxears': return `<path d="M-50,-190 L-62,-250 L-22,-208 Z M50,-190 L62,-250 L22,-208 Z" fill="${C2(c)}" stroke="${LINE}" stroke-width="3"/><path d="M-48,-200 L-56,-236 L-32,-210 Z M48,-200 L56,-236 L32,-210 Z" fill="#ffc8d8"/><path d="M-30,-160 l8,-6 M30,-160 l-8,-6" stroke="#e0304a" stroke-width="3"/>`;
      case 'tengu': return `<g transform="translate(-54,-206) rotate(-24)"><ellipse rx="20" ry="24" fill="#d8303a" stroke="${LINE}" stroke-width="2.5"/><path d="M0,0 L-36,6 L0,10 Z" fill="#d8303a" stroke="${LINE}" stroke-width="2"/><path d="M-10,-8 l6,-4 M4,-8 l6,-4" stroke="${LINE}" stroke-width="2.5"/></g><path d="M-${88},-30 C-150,-80 -130,-130 -100,-70 Z M${88},-30 C150,-80 130,-130 100,-70 Z" fill="#2a2a3a" stroke="${LINE}" stroke-width="2.5"/>`;
      case 'kappa': return `<ellipse cx="0" cy="-214" rx="32" ry="10" fill="#f4fbff" stroke="${LINE}" stroke-width="2.5"/><ellipse cx="0" cy="-216" rx="22" ry="5" fill="#bfe8ff"/>`;
      case 'oni': return `<path d="M-34,-200 L-46,-248 L-18,-208 Z M34,-200 L46,-248 L18,-208 Z" fill="#ffe8a8" stroke="${LINE}" stroke-width="2.5"/><path d="M-12,-98 l4,8 l4,-8 M8,-98 l4,8 l4,-8" fill="#fff" stroke="${LINE}" stroke-width="1.5"/>`;
      case 'specs': return `<rect x="-38" y="-152" width="30" height="20" rx="6" fill="none" stroke="#333" stroke-width="3"/><rect x="8" y="-152" width="30" height="20" rx="6" fill="none" stroke="#333" stroke-width="3"/><path d="M-8,-142 L8,-142" stroke="#333" stroke-width="3"/>`;
      case 'snow': return `<path d="M-40,-200 l6,-6 M40,-200 l-6,-6" stroke="#bfe8ff" stroke-width="3"/><g fill="#dff4ff"><circle cx="-70" cy="-60" r="4"/><circle cx="76" cy="-90" r="3"/><circle cx="64" cy="-30" r="4"/></g>` + `<path d="M30,-222 L66,-246" stroke="#9ad0f0" stroke-width="4"/><circle cx="32" cy="-220" r="7" fill="#e8f8ff" stroke="#9ad0f0" stroke-width="2"/>`;
      case 'scar': return `<path d="M28,-160 l18,14 M30,-150 l6,-6" stroke="#c98a7a" stroke-width="3"/>`;
      case 'leaf': return `<path d="M-20,-214 q-20,-20 -2,-36 q14,16 2,36z M18,-216 q16,-24 34,-14 q-12,20 -34,14z" fill="#5ab04a"/>`;
      default: return '';
    }
  }
  const C2 = c => c.hc;
  function fox(emo) {
    const e = emo === 'h' ? `<path d="M-20,-70 q7,-9 14,0 M6,-70 q7,-9 14,0" stroke="#333" stroke-width="3" fill="none"/>` : emo === 'o' ? `<circle cx="-13" cy="-70" r="8" fill="#fff" stroke="#333" stroke-width="2.5"/><circle cx="13" cy="-70" r="8" fill="#fff" stroke="#333" stroke-width="2.5"/><circle cx="-13" cy="-70" r="3" fill="#333"/><circle cx="13" cy="-70" r="3" fill="#333"/>` : emo === 's' || emo === 'cry' ? `<path d="M-20,-68 q7,6 14,0 M6,-68 q7,6 14,0" stroke="#333" stroke-width="3" fill="none"/><path d="M18,-62 q4,10 0,16 q-4,-6 0,-16" fill="#7cc6ff"/>` : `<ellipse cx="-13" cy="-70" rx="5" ry="7" fill="#333"/><ellipse cx="13" cy="-70" rx="5" ry="7" fill="#333"/><circle cx="-11" cy="-73" r="2" fill="#fff"/><circle cx="15" cy="-73" r="2" fill="#fff"/>`;
    return `<path d="M36,-24 C90,-30 96,-90 70,-110 C74,-70 56,-50 30,-44 Z" fill="#ffa8c8" stroke="${LINE}" stroke-width="3"/><path d="M70,-110 C74,-96 72,-86 66,-80 C80,-84 84,-100 70,-110Z" fill="#fff"/>` +
      `<ellipse cx="0" cy="-22" rx="44" ry="28" fill="#ffa8c8" stroke="${LINE}" stroke-width="3"/><ellipse cx="0" cy="-14" rx="22" ry="14" fill="#fff"/>` +
      `<path d="M-40,-80 L-44,-126 L-12,-100 Z M40,-80 L44,-126 L12,-100 Z" fill="#ffa8c8" stroke="${LINE}" stroke-width="3"/><path d="M-36,-90 L-38,-114 L-20,-100 Z M36,-90 L38,-114 L20,-100 Z" fill="#fff0f6"/>` +
      `<ellipse cx="0" cy="-70" rx="40" ry="34" fill="#ffa8c8" stroke="${LINE}" stroke-width="3"/><ellipse cx="0" cy="-56" rx="20" ry="14" fill="#fff"/>${e}<circle cx="0" cy="-60" r="4" fill="#333"/>` +
      `<ellipse cx="-26" cy="-58" rx="7" ry="4" fill="#ff6f9a" opacity=".7"/><ellipse cx="26" cy="-58" rx="7" ry="4" fill="#ff6f9a" opacity=".7"/><circle cx="0" cy="-104" r="6" fill="#ffd36b" stroke="${LINE}" stroke-width="2"/>`;
  }
  function slime(emo) {
    const e = emo === 'h' ? `<path d="M-22,-50 q8,-10 16,0 M6,-50 q8,-10 16,0" stroke="#223" stroke-width="3.5" fill="none"/>` : emo === 'a' ? `<path d="M-26,-60 l16,8 M26,-60 l-16,8" stroke="#223" stroke-width="4"/><circle cx="-14" cy="-46" r="5" fill="#223"/><circle cx="14" cy="-46" r="5" fill="#223"/>` : emo === 's' || emo === 'cry' ? `<circle cx="-14" cy="-48" r="5" fill="#223"/><circle cx="14" cy="-48" r="5" fill="#223"/><path d="M-20,-40 l-2,14 M20,-40 l2,14" stroke="#7cc6ff" stroke-width="4"/>` : `<circle cx="-14" cy="-48" r="7" fill="#223"/><circle cx="14" cy="-48" r="7" fill="#223"/><circle cx="-12" cy="-51" r="2.5" fill="#fff"/><circle cx="16" cy="-51" r="2.5" fill="#fff"/>`;
    return `<path d="M-60,0 C-66,-40 -40,-96 0,-98 C40,-96 66,-40 60,0 Z" fill="#8a6aff" stroke="${LINE}" stroke-width="3" opacity=".92"/><ellipse cx="-24" cy="-78" rx="10" ry="6" fill="#fff" opacity=".6"/>${e}<path d="M-10,-30 q10,8 20,0" stroke="#223" stroke-width="3" fill="none"/>`;
  }
  function tanuki(emo) {
    const e = emo === 'h' ? `<path d="M-22,-66 q7,-9 14,0 M8,-66 q7,-9 14,0" stroke="#fff" stroke-width="3" fill="none"/>` : emo === 'o' ? `<circle cx="-15" cy="-66" r="7" fill="#fff"/><circle cx="15" cy="-66" r="7" fill="#fff"/><circle cx="-15" cy="-66" r="3" fill="#111"/><circle cx="15" cy="-66" r="3" fill="#111"/>` : `<circle cx="-15" cy="-66" r="4.5" fill="#fff"/><circle cx="15" cy="-66" r="4.5" fill="#fff"/>`;
    return `<path d="M34,-20 C80,-20 86,-70 62,-84 C66,-56 50,-40 28,-36 Z" fill="#8a6a4a" stroke="${LINE}" stroke-width="3"/><path d="M58,-76 l10,6 M54,-60 l12,4" stroke="#4a3a2a" stroke-width="5"/>` +
      `<ellipse cx="0" cy="-22" rx="46" ry="30" fill="#a8845a" stroke="${LINE}" stroke-width="3"/><ellipse cx="0" cy="-16" rx="26" ry="18" fill="#f0dcc0"/>` +
      `<circle cx="-32" cy="-96" r="12" fill="#6a4a3a" stroke="${LINE}" stroke-width="3"/><circle cx="32" cy="-96" r="12" fill="#6a4a3a" stroke="${LINE}" stroke-width="3"/>` +
      `<ellipse cx="0" cy="-66" rx="42" ry="34" fill="#a8845a" stroke="${LINE}" stroke-width="3"/><path d="M-36,-70 Q-16,-84 -2,-62 Q-16,-50 -36,-62 Z M36,-70 Q16,-84 2,-62 Q16,-50 36,-62 Z" fill="#3a2a22"/>${e}<ellipse cx="0" cy="-50" rx="16" ry="11" fill="#f0dcc0"/><circle cx="0" cy="-54" r="4" fill="#222"/>` +
      `<path d="M-14,-104 q-14,-22 4,-30 q10,14 -4,30z" fill="#5ab04a" stroke="${LINE}" stroke-width="2"/>`;
  }
  function cat(emo, calico) {
    if (calico) {
      const e = emo === 'h' ? `<path d="M-18,-60 q6,-8 12,0 M6,-60 q6,-8 12,0" stroke="#333" stroke-width="3" fill="none"/>` : emo === 'o' ? `<circle cx="-12" cy="-60" r="7" fill="#fff" stroke="#333" stroke-width="2"/><circle cx="12" cy="-60" r="7" fill="#fff" stroke="#333" stroke-width="2"/>` : `<circle cx="-12" cy="-60" r="5" fill="#333"/><circle cx="12" cy="-60" r="5" fill="#333"/>`;
      return `<ellipse cx="0" cy="-20" rx="50" ry="30" fill="#fff" stroke="${LINE}" stroke-width="3"/><path d="M-40,-30 q10,-20 30,-10 q-6,18 -30,10z" fill="#f0a040"/><path d="M14,-36 q20,-6 26,14 q-16,8 -26,-14z" fill="#3a3030"/><circle cx="0" cy="-62" r="34" fill="#fff" stroke="${LINE}" stroke-width="3"/><path d="M-30,-82 L-26,-110 L-8,-92 Z" fill="#f0a040" stroke="${LINE}" stroke-width="3"/><path d="M30,-82 L26,-110 L8,-92 Z" fill="#3a3030" stroke="${LINE}" stroke-width="3"/><path d="M-30,-80 q8,-14 22,-12 q-2,14 -22,12z" fill="#f0a040"/>${e}<path d="M-6,-48 q6,6 12,0" stroke="#333" stroke-width="2.5" fill="none"/><circle cx="0" cy="-52" r="3" fill="#ff8aa8"/><path d="M20,-28 q30,-10 40,14" stroke="${LINE}" stroke-width="3" fill="none"/><path d="M-12,-30 l24,0" stroke="#e0304a" stroke-width="5"/><circle cx="0" cy="-24" r="5" fill="#ffd36b" stroke="${LINE}" stroke-width="1.5"/>`;
    }
    const e = emo === 'h' ? `<path d="M-18,-60 q6,-8 12,0 M6,-60 q6,-8 12,0" stroke="#333" stroke-width="3" fill="none"/>` : `<circle cx="-12" cy="-60" r="5" fill="#333"/><circle cx="12" cy="-60" r="5" fill="#333"/>`;
    return `<ellipse cx="0" cy="-20" rx="50" ry="30" fill="#f3c27a" stroke="${LINE}" stroke-width="3"/><circle cx="0" cy="-62" r="34" fill="#f3c27a" stroke="${LINE}" stroke-width="3"/><path d="M-30,-82 L-26,-110 L-8,-92 Z M30,-82 L26,-110 L8,-92 Z" fill="#f3c27a" stroke="${LINE}" stroke-width="3"/>${e}<path d="M-6,-48 q6,6 12,0" stroke="#333" stroke-width="2.5" fill="none"/><path d="M20,-28 q30,-10 40,14" stroke="${LINE}" stroke-width="3" fill="none"/>`;
  }
  // 인물 하나: x,y는 아래 가운데, s는 크기
  const EMO = { laugh: 'h', happy: 'h', like: 'h', thanks: 'h', wow: 'o', shock: 'o', what: 'o', hmph: 'a', angry: 'a', blush: 'b', pound: 'b', cute: 'b', sad: 's', sorry: 's', no: 's', cool: 'c', hm: 'c', ok: 'n', yes: 'h' };
  function person(code, emo, x, y, s, flip) {
    const c = C[code] || C.W;
    SK = c.skin || SKIN; SK2 = c.skin2 || SKIN2;
    emo = EMO[emo] || emo;
    let g;
    if (c.fox) g = fox(emo);
    else if (c.slime) g = slime(emo);
    else if (c.cat) g = cat(emo, c.calico);
    else if (c.tanuki) g = tanuki(emo);
    else {
      g = hairBack(c.hair, c.hc) + body(c) +
        `<ellipse cx="-56" cy="-138" rx="9" ry="13" fill="${SK}" stroke="${LINE}" stroke-width="2.5"/><ellipse cx="56" cy="-138" rx="9" ry="13" fill="${SK}" stroke="${LINE}" stroke-width="2.5"/>` +
        `<path d="M-54,-150 C-54,-215 54,-215 54,-150 C54,-108 30,-88 0,-88 C-30,-88 -54,-108 -54,-150 Z" fill="${SK}" stroke="${LINE}" stroke-width="3"/>` +
        (emo === 'b' || emo === 'h' || emo === 'cry' ? `<ellipse cx="-34" cy="-118" rx="12" ry="6" fill="#ff8aa8" opacity=".75"/><ellipse cx="34" cy="-118" rx="12" ry="6" fill="#ff8aa8" opacity=".75"/>` : '') +
        (emo === 'b' ? `<path d="M-42,-122 l6,-6 M-34,-122 l6,-6 M30,-122 l6,-6 M38,-122 l6,-6" stroke="#e0507a" stroke-width="2"/>` : '') +
        eyes(emo, c.eye) + `<path d="M0,-128 l-3,8 l5,0" stroke="${LINE}88" stroke-width="2" fill="none"/>` + mouth(emo) +
        hairFront(c.hair, c.hc) + acc(c);
      if (emo === 'o') g += `<path d="M70,-230 l10,-26 M84,-214 l24,-14 M90,-190 l26,0" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`;
      if (emo === 'b') g += `<path d="M78,-210 c-8,-12 -24,-4 -14,10 l14,14 l14,-14 c10,-14 -6,-22 -14,-10z" fill="#ff5f8f"/>`;
      if (emo === 'a') g += `<path d="M64,-226 l12,12 m0,-12 l-12,12" stroke="#e03030" stroke-width="4"/>`;
    }
    return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">${g}</g>`;
  }
  // 배경: W×H
  function sky(W, H, a, b) { return `<defs><linearGradient id="g${a.slice(1)}${b.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g${a.slice(1)}${b.slice(1)})"/>`; }
  const BG = {
    home(W, H) { let s = sky(W, H, '#1b1440', '#4a2a6a'); for (let i = 0; i < 7; i++) s += `<circle cx="${(i * 97) % W}" cy="${30 + (i * 37) % 60}" r="${6 + i % 3 * 3}" fill="#ffd36b" opacity=".8"/>`; s += `<rect y="${H * 0.7}" width="${W}" height="${H * 0.3}" fill="#2a1a3a"/><rect x="${W * 0.1}" y="${H * 0.55}" width="${W * 0.3}" height="${H * 0.2}" fill="#c05a3a"/><path d="M${W * 0.08},${H * 0.56} L${W * 0.25},${H * 0.42} L${W * 0.42},${H * 0.56}Z" fill="#e07a3a"/>`; return s; },
    sky(W, H) { let s = sky(W, H, '#6ec6ff', '#ffe0f0'); for (let i = 0; i < 6; i++) s += `<ellipse cx="${(i * 131) % W}" cy="${40 + (i * 53) % (H - 60)}" rx="50" ry="18" fill="#fff" opacity=".8"/>`; for (let i = 0; i < 14; i++) s += `<path d="M${(i * 73) % W},${(i * 41) % H} l0,30" stroke="#fff" stroke-width="2" opacity=".7"/>`; return s; },
    fountain(W, H) { let s = sky(W, H, '#8fd3ff', '#e8f7ff'); s += `<rect y="${H * 0.62}" width="${W}" height="${H * 0.38}" fill="#9bd48a"/><path d="M0,${H * 0.62} L${W},${H * 0.62}" stroke="#6aa860" stroke-width="3"/>`; s += `<path d="M${W * 0.2},${H * 0.6} L${W * 0.2},${H * 0.25} L${W * 0.35},${H * 0.15} L${W * 0.5},${H * 0.25} L${W * 0.5},${H * 0.6}Z" fill="#fff6e0" stroke="#d9c79a" stroke-width="3"/><path d="M${W * 0.55},${H * 0.6} L${W * 0.55},${H * 0.3} L${W * 0.72},${H * 0.18} L${W * 0.88},${H * 0.3} L${W * 0.88},${H * 0.6}Z" fill="#fff6e0" stroke="#d9c79a" stroke-width="3"/>`; s += `<ellipse cx="${W / 2}" cy="${H * 0.82}" rx="${W * 0.35}" ry="${H * 0.1}" fill="#7fd0f0" stroke="#5aa0c0" stroke-width="3"/>`; return s; },
    hall(W, H) { let s = sky(W, H, '#fbe9c8', '#f0c890'); for (let i = 0; i < 5; i++) s += `<rect x="${W * (0.05 + i * 0.22)}" y="0" width="${W * 0.06}" height="${H}" fill="#fff3dc" stroke="#d9b070" stroke-width="2"/>`; s += `<rect y="${H * 0.75}" width="${W}" height="${H * 0.25}" fill="#c0303a"/><path d="M${W * 0.35},${H * 0.75} L${W * 0.65},${H * 0.75} L${W * 0.75},${H} L${W * 0.25},${H}Z" fill="#e04050"/>`; return s; },
    room(W, H) { let s = sky(W, H, '#3a3366', '#5a4a80'); s += `<rect x="${W * 0.6}" y="${H * 0.1}" width="${W * 0.28}" height="${H * 0.35}" fill="#1b1440" stroke="#d9c79a" stroke-width="5"/><circle cx="${W * 0.74}" cy="${H * 0.22}" r="14" fill="#fff6c0"/><rect y="${H * 0.7}" width="${W}" height="${H * 0.3}" fill="#6a4a70"/><rect x="${W * 0.05}" y="${H * 0.55}" width="${W * 0.4}" height="${H * 0.2}" rx="10" fill="#f0d0e0"/>`; return s; },
    kitchen(W, H) { let s = sky(W, H, '#fff4e0', '#ffe0b8'); s += `<rect y="${H * 0.6}" width="${W}" height="${H * 0.4}" fill="#c98a5a"/><rect y="${H * 0.58}" width="${W}" height="${H * 0.05}" fill="#a06a40"/>`; for (let i = 0; i < 4; i++) s += `<circle cx="${W * (0.15 + i * 0.22)}" cy="${H * 0.2}" r="18" fill="none" stroke="#888" stroke-width="5"/><path d="M${W * (0.15 + i * 0.22)},${H * 0.2 - 18} l0,-24" stroke="#888" stroke-width="4"/>`; return s; },
    temple(W, H) { let s = sky(W, H, '#e8f4f0', '#c8e4dc'); s += `<path d="M${W * 0.1},${H * 0.4} L${W / 2},${H * 0.08} L${W * 0.9},${H * 0.4}Z" fill="#f7f4ec" stroke="#c9a24a" stroke-width="4"/>`; for (let i = 0; i < 4; i++) s += `<rect x="${W * (0.16 + i * 0.2)}" y="${H * 0.4}" width="${W * 0.07}" height="${H * 0.45}" fill="#fff" stroke="#c9a24a" stroke-width="3"/>`; s += `<rect y="${H * 0.85}" width="${W}" height="${H * 0.15}" fill="#d8cfb8"/><circle cx="${W / 2}" cy="${H * 0.26}" r="16" fill="#7fb8a6"/>`; return s; },
    yard(W, H) { let s = sky(W, H, '#ffd9a8', '#fff0d8'); s += `<rect y="${H * 0.6}" width="${W}" height="${H * 0.4}" fill="#d9b37a"/>`; s += `<rect x="${W * 0.78}" y="${H * 0.3}" width="${W * 0.04}" height="${H * 0.32}" fill="#8a5a2a"/><circle cx="${W * 0.8}" cy="${H * 0.3}" r="${H * 0.1}" fill="#fff" stroke="#e03a3a" stroke-width="6"/><circle cx="${W * 0.8}" cy="${H * 0.3}" r="${H * 0.04}" fill="#e03a3a"/>`; s += `<rect x="${W * 0.05}" y="${H * 0.5}" width="${W * 0.2}" height="${H * 0.04}" fill="#555"/><circle cx="${W * 0.05}" cy="${H * 0.52}" r="${H * 0.06}" fill="#333"/><circle cx="${W * 0.25}" cy="${H * 0.52}" r="${H * 0.06}" fill="#333"/>`; return s; },
    market(W, H) { let s = sky(W, H, '#9fe0ff', '#fff6e0'); const cols = ['#ff7a7a', '#ffd36b', '#7ad07a', '#7ab8ff']; for (let i = 0; i < 4; i++) { const x = W * (0.02 + i * 0.25); s += `<rect x="${x}" y="${H * 0.35}" width="${W * 0.22}" height="${H * 0.4}" fill="#f6e2c0" stroke="#b08a5a" stroke-width="2"/><path d="M${x - 6},${H * 0.36} L${x + W * 0.11},${H * 0.2} L${x + W * 0.22 + 6},${H * 0.36}Z" fill="${cols[i]}"/>`; for (let j = 0; j < 3; j++) s += `<circle cx="${x + W * (0.04 + j * 0.07)}" cy="${H * 0.5}" r="7" fill="${cols[(i + j + 1) % 4]}"/>`; } s += `<rect y="${H * 0.75}" width="${W}" height="${H * 0.25}" fill="#e8d0a8"/>`; return s; },
    stage(W, H) { let s = sky(W, H, '#14102a', '#3a1a5a'); for (let i = 0; i < 5; i++) s += `<path d="M${W * (0.1 + i * 0.2)},0 L${W * (0.02 + i * 0.2)},${H} L${W * (0.2 + i * 0.2)},${H} Z" fill="${['#ff5fa8', '#b07ce8', '#6ec6ff', '#ffd36b', '#ff5fa8'][i]}" opacity=".18"/>`; s += `<rect y="${H * 0.8}" width="${W}" height="${H * 0.2}" fill="#2a2040"/>`; for (let i = 0; i < 12; i++) s += `<circle cx="${(i * 53) % W}" cy="${H * 0.95}" r="5" fill="#ff5fa8"/>`; return s; },
    garden(W, H) { let s = sky(W, H, '#bfe8ff', '#f4fff0'); s += `<rect y="${H * 0.6}" width="${W}" height="${H * 0.4}" fill="#8fd07a"/>`; const fc = ['#ff6f91', '#ffd36b', '#b07ce8', '#ff9a5a']; for (let i = 0; i < 16; i++) { const x = (i * 47) % W, y = H * 0.65 + (i * 29) % (H * 0.3); s += `<circle cx="${x}" cy="${y}" r="7" fill="${fc[i % 4]}"/><circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`; } s += `<path d="M${W * 0.75},${H * 0.6} L${W * 0.75},${H * 0.3}" stroke="#7a5a3a" stroke-width="10"/><circle cx="${W * 0.75}" cy="${H * 0.25}" r="${H * 0.15}" fill="#5ab04a"/>`; return s; },
    festival(W, H) { let s = sky(W, H, '#0f1030', '#3a2060'); for (let i = 0; i < 10; i++) { const x = (i * 71 + 20) % W, y = 20 + (i * 43) % (H * 0.5); s += `<rect x="${x - 9}" y="${y}" width="18" height="24" rx="6" fill="#ff8a3a"/><rect x="${x - 6}" y="${y + 4}" width="12" height="16" rx="4" fill="#ffd36b"/>`; } for (let i = 0; i < 3; i++) { const x = W * (0.2 + i * 0.3), y = H * 0.2; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; s += `<path d="M${x},${y} l${Math.cos(a) * 26},${Math.sin(a) * 26}" stroke="${['#ff5fa8', '#6ec6ff', '#ffd36b'][i]}" stroke-width="3"/>`; } } s += `<rect y="${H * 0.82}" width="${W}" height="${H * 0.18}" fill="#1a1030"/>`; return s; },
    farm(W, H) { let s = sky(W, H, '#a8dcff', '#fff8e0'); s += `<path d="M0,${H * 0.6} Q${W * 0.3},${H * 0.45} ${W * 0.6},${H * 0.6} T${W},${H * 0.55} L${W},${H} L0,${H}Z" fill="#9ad27a"/>`; s += `<rect x="${W * 0.1}" y="${H * 0.38}" width="${W * 0.2}" height="${H * 0.22}" fill="#c0503a"/><path d="M${W * 0.08},${H * 0.4} L${W * 0.2},${H * 0.26} L${W * 0.32},${H * 0.4}Z" fill="#8a3a2a"/>`; for (let i = 0; i < 6; i++) s += `<path d="M${W * 0.5 + i * 20},${H * 0.75} l0,-20" stroke="#5a9a3a" stroke-width="4"/>`; return s; },
    rain(W, H) { let s = sky(W, H, '#5a6a80', '#8a9ab0'); for (let i = 0; i < 40; i++) s += `<path d="M${(i * 37) % W},${(i * 53) % H} l-6,16" stroke="#cfe0ff" stroke-width="2"/>`; s += `<rect y="${H * 0.75}" width="${W}" height="${H * 0.25}" fill="#4a5a50"/>`; return s; },
    library(W, H) { let s = sky(W, H, '#f0e0c0', '#d8c098'); for (let r = 0; r < 3; r++) { s += `<rect x="0" y="${H * (0.1 + r * 0.25)}" width="${W}" height="6" fill="#8a5a2a"/>`; for (let i = 0; i < 18; i++) s += `<rect x="${i * W / 18 + 2}" y="${H * (0.1 + r * 0.25) - 34}" width="${W / 18 - 4}" height="34" fill="${['#c0503a', '#3a6ac0', '#3a9a5a', '#d0a03a', '#8a3ac0'][(i + r) % 5]}"/>`; } return s; },
    night(W, H) { let s = sky(W, H, '#05061a', '#1a2050'); for (let i = 0; i < 40; i++) s += `<circle cx="${(i * 89) % W}" cy="${(i * 47) % (H * 0.7)}" r="${1 + i % 3}" fill="#fff" opacity="${0.4 + (i % 5) / 10}"/>`; s += `<circle cx="${W * 0.8}" cy="${H * 0.2}" r="22" fill="#fff6c0"/><path d="M0,${H} L${W * 0.3},${H * 0.6} L${W * 0.55},${H * 0.85} L${W * 0.8},${H * 0.55} L${W},${H * 0.8} L${W},${H}Z" fill="#141a30"/>`; return s; },
    ball(W, H) { let s = sky(W, H, '#fff0f6', '#ffd0e4'); s += `<circle cx="${W / 2}" cy="${H * 0.1}" r="${H * 0.12}" fill="#fff6d0" stroke="#ffd700" stroke-width="4"/>`; for (let i = 0; i < 8; i++) s += `<path d="M${W / 2},${H * 0.22} l${(i - 3.5) * 16},26" stroke="#ffd700" stroke-width="2"/>`; for (let x = 0; x < W; x += 40) for (let y = H * 0.7; y < H; y += 20) s += `<rect x="${x + ((y / 20) % 2) * 20}" y="${y}" width="20" height="20" fill="#f0c0d8"/>`; return s; },
    sparkle(W, H) { let s = sky(W, H, '#ffd6e8', '#fff0f8'); for (let i = 0; i < 18; i++) { const x = (i * 67) % W, y = (i * 41) % H; s += `<path d="M${x},${y - 9} L${x + 3},${y - 3} L${x + 9},${y} L${x + 3},${y + 3} L${x},${y + 9} L${x - 3},${y + 3} L${x - 9},${y} L${x - 3},${y - 3}Z" fill="#fff"/>`; } for (let i = 0; i < 10; i++) s += `<circle cx="${(i * 113) % W}" cy="${(i * 71) % H}" r="10" fill="#ffb3c6" opacity=".7"/>`; return s; },
    shock(W, H) { let s = `<rect width="${W}" height="${H}" fill="#fffbe8"/>`; for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; s += `<path d="M${W / 2},${H / 2} L${W / 2 + Math.cos(a) * W},${H / 2 + Math.sin(a) * W} L${W / 2 + Math.cos(a + 0.06) * W},${H / 2 + Math.sin(a + 0.06) * W}Z" fill="#2a2030" opacity=".85"/>`; } s += `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${W * 0.32}" ry="${H * 0.34}" fill="#fffbe8"/>`; return s; },
    mountain(W, H) { let s = sky(W, H, '#ffc89a', '#ffe8d0'); s += `<path d="M0,${H * 0.7} L${W * 0.25},${H * 0.3} L${W * 0.45},${H * 0.6} L${W * 0.7},${H * 0.2} L${W},${H * 0.65} L${W},${H} L0,${H}Z" fill="#7a9a7a"/><path d="M${W * 0.65},${H * 0.28} L${W * 0.7},${H * 0.2} L${W * 0.75},${H * 0.28}Z" fill="#fff"/>`; return s; },
    dark(W, H) { let s = sky(W, H, '#1a0f24', '#3a1a3a'); s += `<path d="M${W * 0.15},${H} L${W * 0.15},${H * 0.3} L${W * 0.25},${H * 0.15} L${W * 0.35},${H * 0.3} L${W * 0.35},${H}Z M${W * 0.6},${H} L${W * 0.6},${H * 0.2} L${W * 0.72},${H * 0.05} L${W * 0.84},${H * 0.2} L${W * 0.84},${H}Z" fill="#0a0610"/>`; for (let i = 0; i < 6; i++) s += `<rect x="${W * (0.2 + (i % 2) * 0.47)}" y="${H * (0.35 + Math.floor(i / 2) * 0.15)}" width="10" height="14" fill="#9b5cff"/>`; return s; },
    sea(W, H) { let s = sky(W, H, '#8fd8ff', '#e0f8ff'); s += `<rect y="${H * 0.5}" width="${W}" height="${H * 0.5}" fill="#3aa0d8"/>`; for (let i = 0; i < 8; i++) s += `<path d="M${(i * 83) % W},${H * 0.6 + (i * 23) % (H * 0.35)} q10,-8 20,0 q10,8 20,0" stroke="#fff" stroke-width="3" fill="none"/>`; s += `<path d="M${W * 0.4},${H * 0.55} L${W * 0.7},${H * 0.55} L${W * 0.65},${H * 0.65} L${W * 0.45},${H * 0.65}Z" fill="#8a5a2a"/><path d="M${W * 0.55},${H * 0.55} L${W * 0.55},${H * 0.25} L${W * 0.68},${H * 0.5}Z" fill="#fff"/>`; return s; },
    store(W, H) { let s = sky(W, H, '#e8f4ff', '#cfe4f8'); for (let r = 0; r < 3; r++) { s += `<rect x="0" y="${H * (0.12 + r * 0.2)}" width="${W}" height="5" fill="#9ab0c8"/>`; for (let i = 0; i < 14; i++) s += `<rect x="${i * W / 14 + 3}" y="${H * (0.12 + r * 0.2) - 26}" width="${W / 14 - 8}" height="26" rx="3" fill="${['#ff7a7a', '#ffd36b', '#7ad07a', '#7ab8ff', '#ff9fd0'][(i + r) % 5]}"/>`; } s += `<rect y="${H * 0.7}" width="${W}" height="${H * 0.3}" fill="#f4f8fc"/><rect x="${W * 0.05}" y="${H * 0.62}" width="${W * 0.4}" height="${H * 0.12}" fill="#5a8ad8"/>`; return s; },
    forest(W, H) { let s = sky(W, H, '#ffe0ef', '#fff4f8'); s += `<rect y="${H * 0.65}" width="${W}" height="${H * 0.35}" fill="#a8d88a"/>`; for (let i = 0; i < 6; i++) { const x = W * (0.05 + i * 0.18); s += `<rect x="${x - 8}" y="${H * 0.3}" width="16" height="${H * 0.4}" fill="#8a5a3a"/><circle cx="${x}" cy="${H * 0.26}" r="${H * 0.16}" fill="#ffb3d1"/><circle cx="${x + 20}" cy="${H * 0.3}" r="${H * 0.1}" fill="#ff9fc4"/>`; } for (let i = 0; i < 24; i++) s += `<ellipse cx="${(i * 61) % W}" cy="${(i * 37) % H}" rx="5" ry="3" fill="#ff8fb8" transform="rotate(${i * 30} ${(i * 61) % W} ${(i * 37) % H})"/>`; return s; },
    magic(W, H) { let s = sky(W, H, '#1a0f4a', '#5a2a8a'); const cx = W / 2, cy = H * 0.55; s += `<circle cx="${cx}" cy="${cy}" r="${H * 0.42}" fill="none" stroke="#ffd36b" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="${H * 0.32}" fill="none" stroke="#ff8fc8" stroke-width="3" stroke-dasharray="10 6"/>`; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; s += `<path d="M${cx + Math.cos(a) * H * 0.42},${cy + Math.sin(a) * H * 0.42} L${cx + Math.cos(a + 2.094) * H * 0.42},${cy + Math.sin(a + 2.094) * H * 0.42}" stroke="#ffd36b88" stroke-width="2"/>`; } for (let i = 0; i < 20; i++) s += `<circle cx="${(i * 71) % W}" cy="${(i * 43) % H}" r="${2 + i % 3}" fill="#fff" opacity=".7"/>`; return s; },
    mirror(W, H) { let s = sky(W, H, '#2a1a4a', '#4a2a6a'); s += `<ellipse cx="${W / 2}" cy="${H * 0.48}" rx="${Math.min(W, H) * 0.42}" ry="${H * 0.46}" fill="#ffd36b"/><ellipse cx="${W / 2}" cy="${H * 0.48}" rx="${Math.min(W, H) * 0.38}" ry="${H * 0.42}" fill="#bfe4ff"/><path d="M${W / 2 - 40},${H * 0.2} l30,-10 M${W / 2 - 30},${H * 0.3} l40,-14" stroke="#fff" stroke-width="5" opacity=".7"/>`; return s; },
    snow(W, H) { let s = sky(W, H, '#a8b8d8', '#eef4ff'); s += `<path d="M0,${H * 0.6} L${W * 0.3},${H * 0.25} L${W * 0.55},${H * 0.55} L${W * 0.8},${H * 0.2} L${W},${H * 0.5} L${W},${H} L0,${H}Z" fill="#fff"/>`; for (let i = 0; i < 40; i++) s += `<circle cx="${(i * 53) % W}" cy="${(i * 29) % H}" r="${2 + i % 3}" fill="#fff"/>`; return s; },
    cave(W, H) { let s = sky(W, H, '#1a1420', '#3a2a30'); s += `<path d="M0,0 L${W},0 L${W},${H * 0.2} Q${W * 0.75},${H * 0.35} ${W / 2},${H * 0.15} Q${W * 0.25},${H * 0.35} 0,${H * 0.2}Z" fill="#0d0a10"/><rect y="${H * 0.78}" width="${W}" height="${H * 0.22}" fill="#2a2228"/>`; for (let i = 0; i < 6; i++) s += `<path d="M${W * (0.1 + i * 0.16)},${H * 0.78} l10,-30 l10,30z" fill="#7ad0ff" opacity=".6"/>`; return s; },
    desert(W, H) { let s = sky(W, H, '#6a5a7a', '#c8a8a8'); s += `<path d="M0,${H * 0.65} Q${W * 0.3},${H * 0.55} ${W * 0.6},${H * 0.68} T${W},${H * 0.62} L${W},${H} L0,${H}Z" fill="#7a6a6a"/>`; for (let i = 0; i < 16; i++) s += `<circle cx="${(i * 67) % W}" cy="${(i * 31) % (H * 0.6)}" r="3" fill="#aaa" opacity=".5"/>`; return s; },
    prison(W, H) { let s = sky(W, H, '#2a2a3a', '#4a4a5a'); for (let i = 0; i < 9; i++) s += `<rect x="${W * (0.05 + i * 0.11)}" y="0" width="10" height="${H}" fill="#1a1a22"/>`; s += `<rect y="${H * 0.08}" width="${W}" height="10" fill="#1a1a22"/><rect y="${H * 0.8}" width="${W}" height="${H * 0.2}" fill="#3a3a44"/>`; return s; },
  };

  // ===== 일본어 시리즈 배경 (에도·요괴 료칸) =====
  const roofs = (W, y, col, n) => { let s = ''; for (let i = 0; i < n; i++) { const x = W * i / n; s += `<path d="M${x - 10},${y} L${x + W / n / 2},${y - 26} L${x + W / n + 10},${y} Z" fill="${col}"/>`; } return s; };
  const lantern = (x, y, r, col) => `<g transform="translate(${x},${y})"><path d="M0,${-r * 1.6} L0,${-r * 1.2}" stroke="#333" stroke-width="2"/><ellipse rx="${r}" ry="${r * 1.25}" fill="${col}" stroke="#5a1a1a" stroke-width="2"/><path d="M${-r},0 L${r},0 M${-r * 0.9},${-r * 0.6} L${r * 0.9},${-r * 0.6} M${-r * 0.9},${r * 0.6} L${r * 0.9},${r * 0.6}" stroke="#5a1a1a55" stroke-width="1.5"/><rect x="${-r * 0.5}" y="${-r * 1.35}" width="${r}" height="${r * 0.2}" fill="#222"/><rect x="${-r * 0.5}" y="${r * 1.15}" width="${r}" height="${r * 0.2}" fill="#222"/></g>`;
  const steam = (W, H, n, y0) => { let s = ''; for (let i = 0; i < n; i++) { const x = (i * 97 + 30) % W, y = y0 + (i * 31) % (H * 0.3); s += `<path d="M${x},${y} q-14,-20 0,-40 q14,-20 0,-40" stroke="#fff" stroke-width="7" fill="none" opacity=".45" stroke-linecap="round"/>`; } return s; };
  Object.assign(BG, {
    chaya(W, H) { let s = sky(W, H, '#bfe6ff', '#fff4e0'); s += `<rect y="${H * 0.66}" width="${W}" height="${H * 0.34}" fill="#d9b88a"/>`;
      s += `<rect x="${W * 0.04}" y="${H * 0.16}" width="${W * 0.62}" height="${H * 0.52}" fill="#8a5a3a"/><rect x="${W * 0.04}" y="${H * 0.1}" width="${W * 0.62}" height="${H * 0.08}" fill="#3a2a2a"/>`;
      for (let i = 0; i < 4; i++) s += `<rect x="${W * (0.08 + i * 0.14)}" y="${H * 0.18}" width="${W * 0.12}" height="${H * 0.2}" fill="#2f4f8f" stroke="#fff" stroke-width="2"/>`;
      s += `<text x="${W * 0.35}" y="${H * 0.32}" font-size="${H * 0.1}" fill="#fff" text-anchor="middle" font-weight="900">茶</text>`;
      s += `<path d="M${W * 0.7},${H * 0.62} L${W * 0.86},${H * 0.12}" stroke="#5a3a2a" stroke-width="6"/><path d="M${W * 0.62},${H * 0.26} Q${W * 0.86},${H * 0.0} ${W * 1.1},${H * 0.26} Z" fill="#d8303a"/>`;
      s += `<rect x="${W * 0.6}" y="${H * 0.6}" width="${W * 0.36}" height="${H * 0.06}" fill="#d8303a"/><rect x="${W * 0.62}" y="${H * 0.66}" width="8" height="${H * 0.1}" fill="#5a3a2a"/><rect x="${W * 0.92}" y="${H * 0.66}" width="8" height="${H * 0.1}" fill="#5a3a2a"/>`;
      s += lantern(W * 0.56, H * 0.3, H * 0.06, '#ffefb8'); return s; },
    edost(W, H) { let s = sky(W, H, '#a8dcff', '#fff4e8'); s += `<rect y="${H * 0.62}" width="${W}" height="${H * 0.38}" fill="#cfae7a"/>`;
      for (let i = 0; i < 5; i++) { const x = W * (i * 0.2), c = ['#7a5a3a', '#6a4a30', '#8a6440'][i % 3]; s += `<rect x="${x}" y="${H * 0.22}" width="${W * 0.2 - 4}" height="${H * 0.42}" fill="${c}"/><rect x="${x + 6}" y="${H * 0.4}" width="${W * 0.2 - 16}" height="${H * 0.08}" fill="${['#2f4f8f', '#d8303a', '#3a7a4a', '#5a3a8a', '#c98a2a'][i]}"/>`; for (let j = 0; j < 4; j++) s += `<rect x="${x + 8 + j * (W * 0.045)}" y="${H * 0.26}" width="4" height="${H * 0.12}" fill="#3a2a1a"/>`; }
      s += roofs(W, H * 0.24, '#3a3a44', 5); for (let i = 0; i < 5; i++) s += lantern(W * (0.1 + i * 0.2), H * 0.56, H * 0.035, '#ffd8a8'); return s; },
    bridge(W, H) { let s = sky(W, H, '#ffd0a0', '#ffeedd'); s += `<rect y="${H * 0.62}" width="${W}" height="${H * 0.38}" fill="#5aa0d0"/>`; for (let i = 0; i < 8; i++) s += `<path d="M${(i * 83) % W},${H * (0.7 + (i % 3) * 0.08)} q20,-8 40,0" stroke="#d8f0ff" stroke-width="3" fill="none"/>`;
      s += `<path d="M${-W * 0.05},${H * 0.62} Q${W / 2},${H * 0.28} ${W * 1.05},${H * 0.62}" stroke="#a8603a" stroke-width="${H * 0.06}" fill="none"/><path d="M${-W * 0.05},${H * 0.55} Q${W / 2},${H * 0.2} ${W * 1.05},${H * 0.55}" stroke="#d8303a" stroke-width="6" fill="none"/>`;
      for (let i = 1; i < 8; i++) { const x = W * i / 8, y = H * 0.62 - Math.sin(Math.PI * i / 8) * H * 0.34; s += `<path d="M${x},${y + 2} L${x},${y - H * 0.08}" stroke="#d8303a" stroke-width="5"/>`; }
      s += `<circle cx="${W * 0.82}" cy="${H * 0.16}" r="${H * 0.07}" fill="#ff8a5a" opacity=".85"/>`; return s; },
    kabuki(W, H) { let s = `<rect width="${W}" height="${H}" fill="#2a1a12"/>`; const cols = ['#1a1a1a', '#d86a2a', '#2f6a3a']; for (let i = 0; i < 12; i++) s += `<rect x="${W * i / 12}" y="0" width="${W / 12 + 1}" height="${H * 0.82}" fill="${cols[i % 3]}"/>`;
      s += `<rect y="${H * 0.82}" width="${W}" height="${H * 0.18}" fill="#b08050"/><rect y="0" width="${W}" height="${H * 0.08}" fill="#6a1a1a"/>`; for (let i = 0; i < 8; i++) s += lantern(W * (0.06 + i * 0.125), H * 0.04, H * 0.03, '#ffefb8'); return s; },
    shrine(W, H) { let s = sky(W, H, '#d8f0ff', '#f4fff4'); s += `<rect y="${H * 0.66}" width="${W}" height="${H * 0.34}" fill="#c8c0b0"/>`; for (let i = 0; i < 3; i++) s += `<circle cx="${W * (0.1 + i * 0.4)}" cy="${H * 0.36}" r="${H * 0.2}" fill="#6ab05a" opacity=".7"/>`;
      s += `<rect x="${W * 0.3}" y="${H * 0.26}" width="${W * 0.035}" height="${H * 0.42}" fill="#e0402a"/><rect x="${W * 0.665}" y="${H * 0.26}" width="${W * 0.035}" height="${H * 0.42}" fill="#e0402a"/><path d="M${W * 0.22},${H * 0.2} Q${W / 2},${H * 0.24} ${W * 0.78},${H * 0.2} L${W * 0.78},${H * 0.25} Q${W / 2},${H * 0.29} ${W * 0.22},${H * 0.25} Z" fill="#2a2a2a"/><rect x="${W * 0.26}" y="${H * 0.25}" width="${W * 0.48}" height="${H * 0.04}" fill="#e0402a"/><rect x="${W * 0.28}" y="${H * 0.33}" width="${W * 0.44}" height="${H * 0.03}" fill="#e0402a"/>`; return s; },
    tatami(W, H) { let s = `<rect width="${W}" height="${H}" fill="#f4ead0"/>`; for (let i = 0; i < 6; i++) s += `<rect x="${W * i / 6}" y="0" width="${W / 6}" height="${H * 0.6}" fill="#fffaf0" stroke="#8a6a4a" stroke-width="4"/><path d="M${W * i / 6},${H * 0.3} l${W / 6},0" stroke="#8a6a4a55" stroke-width="2"/>`;
      s += `<rect y="${H * 0.6}" width="${W}" height="${H * 0.4}" fill="#c8c880"/>`; for (let i = 0; i < 4; i++) s += `<rect x="${W * i / 4}" y="${H * 0.6}" width="${W / 4}" height="${H * 0.4}" fill="none" stroke="#3a5a3a" stroke-width="5"/>`;
      s += `<rect x="${W * 0.4}" y="${H * 0.08}" width="${W * 0.16}" height="${H * 0.4}" fill="#f8f0e0" stroke="#5a3a2a" stroke-width="3"/><path d="M${W * 0.44},${H * 0.36} q${W * 0.04},-${H * 0.14} ${W * 0.08},0" stroke="#3a3a3a" stroke-width="3" fill="none"/>`; return s; },
    museum(W, H) { let s = sky(W, H, '#e8ecf4', '#c8d0dc'); s += `<rect y="${H * 0.72}" width="${W}" height="${H * 0.28}" fill="#a8a8b0"/>`; for (let i = 0; i < 4; i++) s += `<rect x="${W * (0.05 + i * 0.25)}" y="${H * 0.1}" width="${W * 0.18}" height="${H * 0.5}" fill="#fff" stroke="#9aa0aa" stroke-width="3"/>`;
      s += `<rect x="${W * 0.4}" y="${H * 0.4}" width="${W * 0.2}" height="${H * 0.34}" fill="#8a5a3a"/>` + lantern(W * 0.5, H * 0.32, H * 0.08, '#ffe8a8'); return s; },
    hanabi(W, H) { let s = sky(W, H, '#0a0a30', '#2a1a50'); const cols = ['#ffd36b', '#ff6f91', '#7fd8ff', '#b0ff8a', '#ff9a5a']; for (let k = 0; k < 4; k++) { const cx = W * (0.15 + k * 0.24), cy = H * (0.2 + (k % 2) * 0.16), r = H * (0.12 + (k % 3) * 0.03); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; s += `<path d="M${cx + Math.cos(a) * r * 0.3},${cy + Math.sin(a) * r * 0.3} L${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}" stroke="${cols[k]}" stroke-width="3" stroke-linecap="round"/>`; } }
      s += `<rect y="${H * 0.78}" width="${W}" height="${H * 0.22}" fill="#1a2a4a"/>` + roofs(W, H * 0.8, '#0a0a1a', 7); return s; },
    fire(W, H) { let s = sky(W, H, '#3a1a1a', '#a84a1a'); for (let i = 0; i < 6; i++) s += `<ellipse cx="${W * (0.1 + i * 0.17)}" cy="${H * 0.2 + (i % 2) * 30}" rx="${W * 0.14}" ry="${H * 0.12}" fill="#5a4a4a" opacity=".6"/>`;
      s += `<rect x="${W * 0.1}" y="${H * 0.35}" width="${W * 0.8}" height="${H * 0.4}" fill="#3a2a22"/>` + roofs(W, H * 0.36, '#1a1a1a', 4); for (let i = 0; i < 9; i++) { const x = W * (0.12 + i * 0.09); s += `<path d="M${x},${H * 0.75} q-14,-40 6,-80 q4,30 18,40 q4,-24 -2,-40 q30,30 10,80 z" fill="${i % 2 ? '#ff9a2a' : '#ffd36b'}"/>`; }
      s += `<rect y="${H * 0.75}" width="${W}" height="${H * 0.25}" fill="#4a3a2a"/>`; return s; },
    dojo(W, H) { let s = `<rect width="${W}" height="${H}" fill="#e8d8b8"/>`; for (let i = 0; i < 10; i++) s += `<rect x="0" y="${H * (0.62 + i * 0.04)}" width="${W}" height="${H * 0.04}" fill="${i % 2 ? '#c89a6a' : '#b88a5a'}"/>`;
      s += `<rect x="${W * 0.38}" y="${H * 0.06}" width="${W * 0.24}" height="${H * 0.46}" fill="#fffaf0" stroke="#5a3a2a" stroke-width="4"/><text x="${W / 2}" y="${H * 0.36}" font-size="${H * 0.18}" text-anchor="middle" fill="#2a2a2a" font-weight="900">道</text>`;
      for (let i = 0; i < 5; i++) s += `<rect x="${W * (0.04 + i * 0.05)}" y="${H * 0.14}" width="6" height="${H * 0.4}" fill="#8a5a2a"/>`; return s; },
    kura(W, H) { let s = sky(W, H, '#5a6a8a', '#a8b0c8'); s += `<rect y="${H * 0.7}" width="${W}" height="${H * 0.3}" fill="#8a8070"/>`; for (let i = 0; i < 2; i++) { const x = W * (0.08 + i * 0.48); s += `<rect x="${x}" y="${H * 0.28}" width="${W * 0.38}" height="${H * 0.44}" fill="#f4f0e8" stroke="#3a3a3a" stroke-width="3"/><rect x="${x}" y="${H * 0.58}" width="${W * 0.38}" height="${H * 0.14}" fill="#3a3a44"/><rect x="${x + W * 0.14}" y="${H * 0.4}" width="${W * 0.1}" height="${H * 0.18}" fill="#2a2a2a"/>`; } s += roofs(W, H * 0.3, '#22222a', 2); return s; },
    genkan(W, H) { let s = `<rect width="${W}" height="${H}" fill="#5a3a2a"/>`; s += `<rect x="${W * 0.08}" y="${H * 0.1}" width="${W * 0.84}" height="${H * 0.56}" fill="#f8efdc" stroke="#3a2418" stroke-width="5"/>`; for (let i = 1; i < 6; i++) s += `<path d="M${W * (0.08 + i * 0.14)},${H * 0.1} L${W * (0.08 + i * 0.14)},${H * 0.66}" stroke="#3a2418" stroke-width="3"/>`;
      s += `<rect x="${W * 0.3}" y="${H * 0.08}" width="${W * 0.4}" height="${H * 0.26}" fill="#3a4a8a"/><text x="${W / 2}" y="${H * 0.27}" font-size="${H * 0.18}" text-anchor="middle" fill="#fff" font-weight="900">ゆ</text><path d="M${W / 2},${H * 0.08} L${W / 2},${H * 0.34}" stroke="#2a3a6a" stroke-width="3"/>`;
      s += `<rect y="${H * 0.66}" width="${W}" height="${H * 0.34}" fill="#7a5a3a"/><rect y="${H * 0.66}" width="${W}" height="${H * 0.05}" fill="#a87a4a"/>` + lantern(W * 0.12, H * 0.22, H * 0.06, '#ffe8a8') + lantern(W * 0.88, H * 0.22, H * 0.06, '#ffe8a8'); return s; },
    onsen(W, H) { let s = sky(W, H, '#1a2050', '#4a4a7a'); s += `<circle cx="${W * 0.8}" cy="${H * 0.16}" r="${H * 0.08}" fill="#fff6c8"/>`; for (let i = 0; i < 5; i++) s += `<rect x="${W * (0.02 + i * 0.07)}" y="${H * 0.1}" width="8" height="${H * 0.45}" fill="#4a6a3a"/>`;
      s += `<ellipse cx="${W / 2}" cy="${H * 0.8}" rx="${W * 0.6}" ry="${H * 0.26}" fill="#8a8a8a"/><ellipse cx="${W / 2}" cy="${H * 0.82}" rx="${W * 0.5}" ry="${H * 0.18}" fill="#7fc8d8"/>`; for (let i = 0; i < 9; i++) s += `<ellipse cx="${W * (0.06 + i * 0.11)}" cy="${H * (0.62 + (i % 2) * 0.05)}" rx="${W * 0.06}" ry="${H * 0.05}" fill="#6a6a70" stroke="#4a4a50" stroke-width="2"/>`;
      return s + steam(W, H, 7, H * 0.66); },
    rouka(W, H) { let s = `<rect width="${W}" height="${H}" fill="#3a2a22"/>`; s += `<path d="M0,0 L${W * 0.38},${H * 0.3} L${W * 0.62},${H * 0.3} L${W},0 Z" fill="#4a3428"/><path d="M0,${H} L${W * 0.38},${H * 0.62} L${W * 0.62},${H * 0.62} L${W},${H} Z" fill="#9a6a42"/>`;
      s += `<path d="M0,0 L${W * 0.38},${H * 0.3} L${W * 0.38},${H * 0.62} L0,${H} Z" fill="#f4ead4"/><path d="M${W},0 L${W * 0.62},${H * 0.3} L${W * 0.62},${H * 0.62} L${W},${H} Z" fill="#f4ead4"/>`; for (let i = 1; i < 4; i++) { const x = W * 0.38 * i / 4; s += `<path d="M${x},${H * 0.3 * i / 4} L${x},${H - H * 0.38 * i / 4}" stroke="#3a2418" stroke-width="3"/><path d="M${W - x},${H * 0.3 * i / 4} L${W - x},${H - H * 0.38 * i / 4}" stroke="#3a2418" stroke-width="3"/>`; }
      s += `<rect x="${W * 0.38}" y="${H * 0.3}" width="${W * 0.24}" height="${H * 0.32}" fill="#1a120e"/>` + lantern(W * 0.5, H * 0.14, H * 0.05, '#ffd8a0'); return s; },
    bamboo(W, H) { let s = sky(W, H, '#d8f4d0', '#a8d8a0'); for (let i = 0; i < 12; i++) { const x = (i * 61 + 10) % W, w = 10 + (i % 3) * 5; s += `<rect x="${x}" y="0" width="${w}" height="${H}" fill="${i % 2 ? '#5aa04a' : '#7ab85a'}"/>`; for (let j = 1; j < 5; j++) s += `<rect x="${x - 1}" y="${H * j / 5}" width="${w + 2}" height="4" fill="#3a7a3a"/>`; } s += `<rect y="${H * 0.82}" width="${W}" height="${H * 0.18}" fill="#9a8a5a"/>`; return s; },
    yonight(W, H) { let s = sky(W, H, '#0a0a24', '#2a1a40'); s += `<circle cx="${W * 0.15}" cy="${H * 0.15}" r="${H * 0.07}" fill="#fff6c8"/>`; s += `<rect y="${H * 0.4}" width="${W}" height="${H * 0.3}" fill="#1a1420"/>` + roofs(W, H * 0.42, '#0a0810', 6); s += `<rect y="${H * 0.7}" width="${W}" height="${H * 0.3}" fill="#3a2a2a"/>`;
      for (let i = 0; i < 9; i++) s += lantern(W * (0.06 + i * 0.11), H * (0.5 + (i % 2) * 0.04), H * 0.035, ['#ff8a5a', '#ffd36b', '#ff6f91'][i % 3]); for (let i = 0; i < 6; i++) s += `<circle cx="${(i * 113 + 50) % W}" cy="${H * (0.25 + (i % 3) * 0.06)}" r="5" fill="#7fffd8" opacity=".7"/>`; return s; },
    fog(W, H) { let s = sky(W, H, '#8a9aa8', '#d8e0e4'); s += `<path d="M0,${H * 0.5} L${W * 0.3},${H * 0.2} L${W * 0.55},${H * 0.45} L${W * 0.8},${H * 0.15} L${W},${H * 0.4} L${W},${H} L0,${H}Z" fill="#6a7a80"/>`; s += `<rect y="${H * 0.7}" width="${W}" height="${H * 0.3}" fill="#5a5a5a"/><rect x="${W * 0.75}" y="${H * 0.4}" width="6" height="${H * 0.32}" fill="#555"/><circle cx="${W * 0.75 + 3}" cy="${H * 0.38}" r="${H * 0.05}" fill="#d8303a" stroke="#fff" stroke-width="3"/>`;
      for (let i = 0; i < 6; i++) s += `<ellipse cx="${(i * 131) % W}" cy="${H * (0.45 + (i % 3) * 0.12)}" rx="${W * 0.3}" ry="${H * 0.06}" fill="#fff" opacity=".45"/>`; return s; },
    spring(W, H) { let s = sky(W, H, '#c8e8f8', '#e8f8f0'); s += `<path d="M0,${H * 0.55} L${W * 0.25},${H * 0.25} L${W * 0.5},${H * 0.5} L${W * 0.75},${H * 0.2} L${W},${H * 0.5} L${W},${H} L0,${H}Z" fill="#7a8a6a"/>`; s += `<path d="M${W * 0.45},${H * 0.4} Q${W * 0.5},${H * 0.6} ${W * 0.4},${H}" stroke="#9fe0ff" stroke-width="${W * 0.06}" fill="none"/>`;
      for (let i = 0; i < 7; i++) s += `<ellipse cx="${W * (0.05 + i * 0.15)}" cy="${H * (0.82 + (i % 2) * 0.06)}" rx="${W * 0.08}" ry="${H * 0.06}" fill="#8a8a80" stroke="#5a5a50" stroke-width="2"/>`; return s + steam(W, H, 3, H * 0.6); },
    storm(W, H) { let s = sky(W, H, '#2a2a3a', '#5a5a6a'); for (let i = 0; i < 50; i++) s += `<path d="M${(i * 37) % W},${(i * 53) % H} l-12,24" stroke="#cfe0ff" stroke-width="2" opacity=".7"/>`; s += `<path d="M${W * 0.6},0 L${W * 0.52},${H * 0.3} L${W * 0.6},${H * 0.3} L${W * 0.5},${H * 0.6}" stroke="#fff6a0" stroke-width="5" fill="none"/>`; s += `<rect y="${H * 0.72}" width="${W}" height="${H * 0.28}" fill="#2a2a30"/>` + roofs(W, H * 0.74, '#14141a', 4); return s; },
  });
  // 한 칸 그리기: cast = [[code, emo], ...], focus = 주인공급 크게 그릴 인물
  function panel(W, H, bg, cast, mode) {
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">`;
    s += (BG[bg] || BG.hall)(W, H);
    const n = cast.length;
    if (mode === 'op' && n) { // 오프닝: 세로 화면, 인물은 가운데 아래
      // 세로 화면은 양옆이 잘리므로 4명 이상이면 두 줄로 (뒷줄: 처음과 끝 인물)
      const back = n > 3 ? [cast[0], cast[n - 1]] : [], front = n > 3 ? cast.slice(1, n - 1) : cast, m = front.length;
      back.forEach(([code, emo], i) => { s += person(code, emo, W * (0.3 + i * 0.4), H * 0.7, Math.min(H / 700, 0.8), i === 1); });
      const sc = Math.min(H / 560, (W * 0.72 / m) / 200);
      front.forEach(([code, emo], i) => { s += person(code, emo, W * (0.14 + 0.72 * (i + 0.5) / m), H * 0.86, sc, i >= m / 2 && m > 1 && i !== (m - 1) / 2); });
    } else     if (mode === 'face' && n) { const sc = W / 170; s += person(cast[0][0], cast[0][1], W / 2, H / 2 + 150 * sc, sc, false); }
    else if (mode === 'close' && n) { // 한 명 크게
      const [code, emo] = cast[0];
      s += person(code, emo, W / 2, H + 95, Math.min(W / 230, H / 230) * 1.0, false);
      if (cast[1]) s += person(cast[1][0], cast[1][1], W * 0.9, H + 10, Math.min(W, H) / 520, true);
    } else if (n) {
      const sc = Math.min(H / 300, (W / n) / 190) * (n > 2 ? 0.95 : 1.05);
      cast.forEach(([code, emo], i) => {
        const x = W * (i + 0.5) / n;
        s += person(code, emo, x, H + 6, sc, i >= n / 2 && n > 1);
      });
    }
    return s + '</svg>';
  }
  window.ART = { C, panel, person };
})();
