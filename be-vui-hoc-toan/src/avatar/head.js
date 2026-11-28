const BANGS = 'M50 96 Q46 36 100 34 Q154 36 150 96 Q146 66 130 56 Q120 72 100 62 Q80 72 70 56 Q54 66 50 96 Z';
function drawHair(it, part) {
  const [defs, c] = fillOf(it.c); const t = it.t;
  if (part === 'back') {
    if (t === 'long') return defs + `<path d="M48 92 Q44 34 100 32 Q156 34 152 92 L158 180 Q130 192 100 186 Q70 192 42 180 Z" fill="${c}"/>`;
    if (t === 'bob') return defs + `<path d="M46 92 Q44 34 100 32 Q156 34 154 92 L154 134 Q100 148 46 134 Z" fill="${c}"/>`;
    if (t === 'pigtails') return `<ellipse cx="36" cy="124" rx="17" ry="26" fill="${c}"/><ellipse cx="164" cy="124" rx="17" ry="26" fill="${c}"/>`;
    if (t === 'bun') return `<circle cx="100" cy="34" r="22" fill="${c}"/>`;
    if (t === 'ponytail') return `<path d="M128 46 Q182 60 172 150 Q166 172 152 156 Q164 92 122 64 Z" fill="${c}"/>`;
    if (t === 'curly') { let s = ''; for (let a = 150; a <= 390; a += 30) { const r = a * Math.PI / 180; s += `<circle cx="${100 + 52 * Math.cos(r)}" cy="${96 + 52 * Math.sin(r)}" r="17" fill="${c}"/>`; } return s; }
    return '';
  }
  if (t === 'short') return defs + `<path d="M50 92 Q48 32 100 32 Q152 32 150 92 Q144 62 124 56 Q104 68 84 56 Q60 60 50 92 Z" fill="${c}"/>`;
  if (t === 'spiky') return `<path d="M48 94 L50 52 L62 60 L64 28 L80 46 L92 16 L104 42 L118 18 L124 46 L140 30 L140 58 L154 52 L152 94 Q142 64 100 64 Q58 64 48 94 Z" fill="${c}"/>`;
  if (t === 'curly') { let s = ''; for (let a = 195; a <= 345; a += 25) { const r = a * Math.PI / 180; s += `<circle cx="${100 + 46 * Math.cos(r)}" cy="${84 + 46 * Math.sin(r)}" r="15" fill="${c}"/>`; } return s; }
  let s = defs + `<path d="${BANGS}" fill="${c}"/>`;
  if (t === 'pigtails') s += `<circle cx="47" cy="106" r="6" fill="${it.x || '#ef476f'}"/><circle cx="153" cy="106" r="6" fill="${it.x || '#ef476f'}"/>`;
  if (t === 'ponytail') s += `<circle cx="132" cy="52" r="6" fill="#ef476f"/>`;
  if (it.set === 'ice') s += emo('✨', 70, 46, 14);
  return s;
}
function drawHat(it) {
  const c = it.c, d = shade(c, -35);
  switch (it.t) {
    case 'cap': return `<path d="M52 64 Q54 24 100 24 Q146 24 148 64 Z" fill="${c}"/><path d="M96 58 L170 62 Q166 72 96 68 Z" fill="${d}"/><circle cx="100" cy="25" r="4" fill="${d}"/>`;
    case 'beanie': return `<path d="M50 70 Q50 20 100 20 Q150 20 150 70 Z" fill="${c}"/><rect x="48" y="60" width="104" height="14" rx="7" fill="${d}"/><circle cx="100" cy="18" r="10" fill="#fff"/>`;
    case 'bow': return `<path d="M132 44 L110 28 L112 60 Z" fill="${c}"/><path d="M132 44 L154 28 L152 60 Z" fill="${c}"/><circle cx="132" cy="44" r="7" fill="${d}"/>`;
    case 'bigbow': return `<path d="M100 36 L66 16 L68 56 Z" fill="${c}"/><path d="M100 36 L134 16 L132 56 Z" fill="${c}"/><circle cx="100" cy="36" r="9" fill="${d}"/>`;
    case 'crown': return `<path d="M66 52 L70 14 L86 34 L100 8 L114 34 L130 14 L134 52 Z" fill="${c}" stroke="${d}" stroke-width="2"/><circle cx="100" cy="40" r="5" fill="#e63946"/><circle cx="82" cy="44" r="4" fill="#3a86ff"/><circle cx="118" cy="44" r="4" fill="#2ec27e"/>`;
    case 'tiara': return `<path d="M72 46 L80 28 L90 38 L100 16 L110 38 L120 28 L128 46 Z" fill="${c}" stroke="#fff" stroke-width="2"/><path d="${starP(100, 28, 6, 3)}" fill="#fff"/>`;
    case 'emojirow': return `<text x="100" y="40" font-size="20" text-anchor="middle" dominant-baseline="central" letter-spacing="-2">${it.x}</text>`;
    case 'catears': return `<path d="M58 70 Q100 20 142 70" fill="none" stroke="${d}" stroke-width="5"/><path d="M60 58 L62 24 L86 44 Z" fill="${c}"/><path d="M140 58 L138 24 L114 44 Z" fill="${c}"/><path d="M66 50 L67 34 L78 44 Z" fill="#fff" opacity=".6"/><path d="M134 50 L133 34 L122 44 Z" fill="#fff" opacity=".6"/>`;
    case 'witch': return `<path d="M60 50 L106 0 L140 50 Z" fill="${c}"/><ellipse cx="100" cy="50" rx="62" ry="10" fill="${d}"/><rect x="66" y="38" width="68" height="8" fill="#ffd166"/>` + emo('⭐', 108, 24, 14);
    case 'halo': return `<ellipse cx="100" cy="20" rx="32" ry="8" fill="none" stroke="${c}" stroke-width="6"/>`;
    case 'sunhat': return `<ellipse cx="100" cy="50" rx="74" ry="15" fill="${c}"/><path d="M60 50 Q62 14 100 14 Q138 14 140 50 Z" fill="${c}"/><rect x="61" y="38" width="78" height="9" fill="#e63946"/>` + emo('🌺', 132, 40, 16);
    case 'pirate': return `<path d="M40 56 Q100 -4 160 56 Q100 40 40 56 Z" fill="${c}"/>` + emo('☠️', 100, 30, 18);
    case 'helmet': return `<circle cx="100" cy="88" r="62" fill="#cfe8ff" opacity=".35" stroke="${c}" stroke-width="7"/><path d="M62 52 Q80 34 104 32" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/><rect x="88" y="20" width="24" height="10" rx="4" fill="#adb5bd"/>`;
    case 'ninja': return `<path d="M48 86 Q48 34 100 34 Q152 34 152 86 Z" fill="${c}"/><path d="M50 104 Q100 110 150 104 Q148 142 100 142 Q52 142 50 104 Z" fill="${c}"/><rect x="48" y="70" width="104" height="9" fill="${shade(c, 40)}"/><path d="M150 74 L172 64 L168 86 Z" fill="${shade(c, 40)}"/>`;
  }
  return '';
}
function drawGlasses(it) {
  const c = it.c;
  switch (it.t) {
    case 'round': return `<circle cx="82" cy="94" r="13" fill="#fff" fill-opacity=".15" stroke="${c}" stroke-width="3.5"/><circle cx="118" cy="94" r="13" fill="#fff" fill-opacity=".15" stroke="${c}" stroke-width="3.5"/><path d="M95 93 Q100 89 105 93" stroke="${c}" stroke-width="3" fill="none"/>`;
    case 'sun': return `<rect x="66" y="84" width="30" height="20" rx="8" fill="${c}"/><rect x="104" y="84" width="30" height="20" rx="8" fill="${c}"/><rect x="94" y="89" width="12" height="4" fill="${c}"/><rect x="70" y="87" width="8" height="4" rx="2" fill="#fff" opacity=".5"/>`;
    case 'heart': return `<path d="${heartP(82, 94, 12)}" fill="${c}"/><path d="${heartP(118, 94, 12)}" fill="${c}"/><rect x="94" y="90" width="12" height="3" fill="${c}"/>`;
    case 'star': return `<path d="${starP(82, 94, 16, 8)}" fill="${c}"/><path d="${starP(118, 94, 16, 8)}" fill="${c}"/><rect x="94" y="90" width="12" height="3" fill="${c}"/>`;
    case 'mask': return `<path fill-rule="evenodd" d="M56 84 Q100 74 144 84 L144 104 Q100 98 56 104 Z M73 94 a9 7 0 1 0 18 0 a9 7 0 1 0 -18 0 Z M109 94 a9 7 0 1 0 18 0 a9 7 0 1 0 -18 0 Z" fill="${c}"/>`;
  }
  return '';
}

function drawEars(ch) {
  const c = ch.skin, d = shade(c, -30), k = ch.kind;
  if (k === 'human') return `<circle cx="51" cy="94" r="9" fill="${c}"/><circle cx="149" cy="94" r="9" fill="${c}"/>`;
  if (k === 'cat' || k === 'fox') { const tip = k === 'fox' ? '#fff' : '#ffafcc'; return `<path d="M54 70 L58 22 L94 46 Z" fill="${c}"/><path d="M146 70 L142 22 L106 46 Z" fill="${c}"/><path d="M62 58 L64 34 L84 48 Z" fill="${tip}"/><path d="M138 58 L136 34 L116 48 Z" fill="${tip}"/>`; }
  if (k === 'bunny') return `<ellipse cx="78" cy="22" rx="12" ry="36" fill="${c}" transform="rotate(-10 78 22)"/><ellipse cx="122" cy="22" rx="12" ry="36" fill="${c}" transform="rotate(10 122 22)"/><ellipse cx="78" cy="24" rx="6" ry="26" fill="#ffc8dd" transform="rotate(-10 78 24)"/><ellipse cx="122" cy="24" rx="6" ry="26" fill="#ffc8dd" transform="rotate(10 122 24)"/>`;
  if (k === 'bear' || k === 'panda') { const e = k === 'panda' ? ch.limb : c; return `<circle cx="60" cy="48" r="17" fill="${e}"/><circle cx="140" cy="48" r="17" fill="${e}"/>` + (k === 'bear' ? `<circle cx="60" cy="48" r="9" fill="${d}"/><circle cx="140" cy="48" r="9" fill="${d}"/>` : ''); }
  if (k === 'unicorn') return `<path d="M62 56 L64 26 L84 44 Z" fill="${c}"/><path d="M138 56 L136 26 L116 44 Z" fill="${c}"/>`;
  if (k === 'dino') { let s = ''; for (const [x, y, r] of [[64, 52, -40], [82, 40, -15], [100, 36, 0], [118, 40, 15], [136, 52, 40]]) s += `<path d="M${x - 9} ${y + 8} L${x} ${y - 14} L${x + 9} ${y + 8} Z" fill="${shade(c, -45)}" transform="rotate(${r} ${x} ${y})"/>`; return s; }
  if (k === 'dragon') return `<path d="M70 50 Q60 20 74 14 Q72 34 84 44 Z" fill="#ffd166"/><path d="M130 50 Q140 20 126 14 Q128 34 116 44 Z" fill="#ffd166"/><path d="M48 90 L36 76 L52 80 Z" fill="${d}"/><path d="M152 90 L164 76 L148 80 Z" fill="${d}"/>`;
  return '';
}

function drawFace(ch, o) {
  const k = ch.kind, c = ch.skin; let s = '';
  if (k === 'panda') s += `<ellipse cx="80" cy="95" rx="12" ry="15" fill="${ch.limb}" transform="rotate(20 80 95)"/><ellipse cx="120" cy="95" rx="12" ry="15" fill="${ch.limb}" transform="rotate(-20 120 95)"/>`;
  if (k === 'bear' || k === 'fox' || k === 'panda' || k === 'dino' || k === 'dragon') s += `<ellipse cx="100" cy="114" rx="17" ry="12" fill="${k === 'bear' ? shade(c, 40) : k === 'fox' ? '#fff3e6' : k === 'panda' ? '#fff' : shade(c, 30)}"/>`;
  if (k === 'unicorn') s += `<ellipse cx="100" cy="116" rx="18" ry="11" fill="#ffe5f1"/>`;
  if (o.eyeshadow) s += `<ellipse cx="82" cy="86" rx="11" ry="6" fill="${o.eyeshadow.c}" opacity=".65"/><ellipse cx="118" cy="86" rx="11" ry="6" fill="${o.eyeshadow.c}" opacity=".65"/>`;
  for (const [x, flip] of [[82, -1], [118, 1]]) {
    if (ch.eyes === 'anime') s += `<ellipse cx="${x}" cy="94" rx="9" ry="12" fill="#2b2d42"/><ellipse cx="${x}" cy="96" rx="7" ry="9" fill="${ch.iris}"/><circle cx="${x + 3}" cy="89" r="3.6" fill="#fff"/><circle cx="${x - 3}" cy="100" r="1.8" fill="#fff"/><path d="M${x - 11} ${84 + (flip < 0 ? 2 : 0)} Q${x} 78 ${x + 11} ${84 + (flip > 0 ? 2 : 0)}" stroke="#2b2d42" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    else if (ch.eyes === 'panda') s += `<circle cx="${x}" cy="95" r="6" fill="#fff"/><circle cx="${x}" cy="96" r="3.5" fill="#2b2d42"/>`;
    else s += `<circle cx="${x}" cy="95" r="6" fill="#2b2d42"/><circle cx="${x + 2}" cy="92" r="2" fill="#fff"/>`;
  }
  if (k === 'cat') s += `<path d="M96 106 L104 106 L100 111 Z" fill="#ff8fab"/><path d="M60 108 L82 110 M60 116 L82 114 M140 108 L118 110 M140 116 L118 114" stroke="#7a5230" stroke-width="1.5"/>`;
  else if (k !== 'human') s += `<ellipse cx="100" cy="107" rx="5.5" ry="4" fill="#2b2d42"/>`;
  if (o.blush) s += `<ellipse cx="71" cy="111" rx="10" ry="6" fill="${o.blush.c}" opacity=".6"/><ellipse cx="129" cy="111" rx="10" ry="6" fill="${o.blush.c}" opacity=".6"/>`;
  if (o.lips) s += `<path d="M90 117 Q100 128 110 117 Q100 121 90 117 Z" fill="${o.lips.c}"/>` + (o.lips.x ? `<ellipse cx="96" cy="120" rx="3" ry="1.5" fill="#fff" opacity=".8"/>` : '');
  else s += `<path d="M92 117 Q100 125 108 117" stroke="#a63d40" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (o.sticker) s += emo(o.sticker.x, 132, 124, 13);
  return s;
}
