function drawTop(it) {
  const [defs, c] = fillOf(it.c), d = shade(it.c, -30);
  const torso = `<path d="M70 134 Q100 127 130 134 L132 199 L68 199 Z" fill="${c}"/>`;
  const sShort = `<rect x="51" y="135" width="25" height="28" rx="9" fill="${c}"/><rect x="124" y="135" width="25" height="28" rx="9" fill="${c}"/>`;
  const sLong = `<rect x="52" y="135" width="22" height="61" rx="10" fill="${c}"/><rect x="126" y="135" width="22" height="61" rx="10" fill="${c}"/>`;
  const collar = `<path d="M88 132 Q100 142 112 132" stroke="${d}" stroke-width="3" fill="none"/>`;
  const em = it.x ? emo(it.x, 100, 170, 22) : '';
  switch (it.t) {
    case 'tee': return sShort + torso + collar + em;
    case 'long': return sLong + torso + collar + em;
    case 'tank': return torso.replace('M70 134', 'M74 136') + `<rect x="78" y="128" width="8" height="10" fill="${c}"/><rect x="114" y="128" width="8" height="10" fill="${c}"/>` + em;
    case 'stripe': return `<rect x="51" y="135" width="25" height="28" rx="9" fill="#fff"/><rect x="124" y="135" width="25" height="28" rx="9" fill="#fff"/><path d="M70 134 Q100 127 130 134 L132 199 L68 199 Z" fill="#fff"/>` + [146, 160, 174, 188].map(y => `<rect x="69" y="${y}" width="62" height="6" fill="${c}"/>`).join('') + `<rect x="52" y="148" width="23" height="5" fill="${c}"/><rect x="125" y="148" width="23" height="5" fill="${c}"/>`;
    case 'hoodie': return `<ellipse cx="100" cy="134" rx="30" ry="9" fill="${d}"/>` + sLong + torso + `<rect x="80" y="172" width="40" height="18" rx="6" fill="${d}"/><line x1="94" y1="136" x2="93" y2="156" stroke="#fff" stroke-width="2.5"/><line x1="106" y1="136" x2="107" y2="156" stroke="#fff" stroke-width="2.5"/>`;
    case 'rainbow': { const id = uid(); return gradDef(id, RAINBOW) + sLong.replace(/fill="[^"]+"/g, `fill="url(#${id})"`) + torso.replace(/fill="[^"]+"/, `fill="url(#${id})"`) + collar; }
    case 'vest': return `<rect x="52" y="135" width="22" height="61" rx="10" fill="#fff"/><rect x="126" y="135" width="22" height="61" rx="10" fill="#fff"/><path d="M70 134 Q100 127 130 134 L132 199 L68 199 Z" fill="#fff"/><path d="M70 134 L96 134 L100 199 L68 199 Z" fill="${c}"/><path d="M130 134 L104 134 L100 199 L132 199 Z" fill="${c}"/><path d="M90 136 L100 142 L110 136 L110 148 L100 142 L90 148 Z" fill="#e63946"/>`;
    case 'sailor': return sShort.replace(/fill="[^"]+"/g, 'fill="#fff"') + `<path d="M70 134 Q100 127 130 134 L132 199 L68 199 Z" fill="#fff"/><path d="M72 132 L100 160 L128 132 L134 150 L100 168 L66 150 Z" fill="#1d3557"/><path d="M92 158 L100 176 L108 158 Z" fill="#e63946"/>`;
    case 'astro': return sLong + torso + `<rect x="84" y="150" width="32" height="26" rx="4" fill="#dee2e6" stroke="#adb5bd" stroke-width="2"/><circle cx="92" cy="158" r="3" fill="#e63946"/><circle cx="100" cy="158" r="3" fill="#2ec27e"/><circle cx="108" cy="158" r="3" fill="#3a86ff"/><rect x="89" y="166" width="22" height="4" fill="#adb5bd"/>` + emo('🚀', 120, 142, 10);
    case 'ninja': return sLong + torso + `<path d="M80 132 L100 160 L120 132" stroke="${shade(c, 40)}" stroke-width="5" fill="none"/><rect x="68" y="184" width="64" height="9" fill="#e9c46a"/>`;
    case 'hero': return sLong + torso + `<rect x="68" y="186" width="64" height="9" fill="#ffd166"/><path d="M104 144 L90 168 L100 168 L94 184 L112 158 L102 158 L108 144 Z" fill="#ffd166"/>`;
    case 'pirate': return `<rect x="52" y="135" width="22" height="61" rx="10" fill="#fff"/><rect x="126" y="135" width="22" height="61" rx="10" fill="#fff"/><path d="M70 134 Q100 127 130 134 L132 199 L68 199 Z" fill="#fff"/>` + [148, 164, 180].map(y => `<rect x="69" y="${y}" width="62" height="6" fill="${c}"/>`).join('') + `<path d="M70 134 L90 134 L84 199 L68 199 Z" fill="#22223b"/><path d="M130 134 L110 134 L116 199 L132 199 Z" fill="#22223b"/>`;
  }
  return sShort + torso;
}
function drawBottom(it) {
  const [defs, c] = fillOf(it.c), d = shade(it.c, -30);
  switch (it.t) {
    case 'shorts': return `<path d="M73 188 L127 188 L129 224 L103 224 L100 208 L97 224 L71 224 Z" fill="${c}"/>`;
    case 'pants': return `<path d="M74 188 L126 188 L124 257 L102 257 L100 212 L98 257 L76 257 Z" fill="${c}"/>`;
    case 'skirt': return `<path d="M72 186 L128 186 L142 232 L58 232 Z" fill="${c}"/>` + (it.x ? emo(it.x, 84, 214, 12) + emo(it.x, 116, 222, 12) : '');
    case 'pleated': return `<path d="M72 186 L128 186 L142 232 L58 232 Z" fill="${c}"/>` + [80, 92, 104, 116].map((x, i) => `<line x1="${x + 2}" y1="190" x2="${x - 10 + i * 8}" y2="232" stroke="${d}" stroke-width="2"/>`).join('') + (it.id === 'bt_plaid' ? `<line x1="64" y1="214" x2="136" y2="214" stroke="#fff" stroke-width="2" opacity=".6"/>` : '');
    case 'tutu': return `<path d="M70 186 L130 186 L150 222 L138 214 L128 226 L116 214 L104 228 L92 214 L80 226 L68 214 L50 222 Z" fill="${c}"/><path d="M72 186 L128 186 L140 210 L60 210 Z" fill="${shade(it.c, 20)}"/>`;
  }
  return '';
}
function drawDress(it) {
  const [defs, c] = fillOf(it.c), d = shade(it.c === 'galaxy' ? '#5a189a' : it.c, -30);
  const sl = `<circle cx="61" cy="143" r="13" fill="${c}"/><circle cx="139" cy="143" r="13" fill="${c}"/>`;
  const bod = `<path d="M70 134 Q100 127 130 134 L128 186 L72 186 Z" fill="${c}"/>`;
  if (it.t === 'gown') return defs + sl + bod + `<path d="M72 180 L128 180 L156 262 Q100 272 44 262 Z" fill="${c}"/><path d="M72 182 Q100 196 128 182" stroke="${d}" stroke-width="4" fill="none"/>` + (it.x ? emo(it.x, 86, 226, 14) + emo(it.x, 118, 244, 14) + emo(it.x, 100, 160, 14) : '');
  return defs + sl + bod + `<path d="M72 180 L128 180 L148 242 L52 242 Z" fill="${c}"/><path d="M72 182 Q100 194 128 182" stroke="${d}" stroke-width="4" fill="none"/>` + (it.x ? emo(it.x, 100, 156, 18) : '');
}
function drawShoes(it) {
  const c = it.c, d = shade(c, -40); let s = '';
  for (const x of [88, 112]) {
    if (it.t === 'sneaker') s += `<path d="M${x - 13} 270 Q${x - 13} 252 ${x} 252 Q${x + 15} 254 ${x + 15} 270 Z" fill="${c}"/><rect x="${x - 14}" y="266" width="30" height="6" rx="3" fill="${d}"/><line x1="${x - 4}" y1="258" x2="${x + 6}" y2="258" stroke="${d}" stroke-width="2"/>`;
    else if (it.t === 'boots') s += `<rect x="${x - 11}" y="232" width="22" height="34" rx="5" fill="${c}"/><path d="M${x - 12} 270 Q${x - 12} 258 ${x} 258 Q${x + 15} 260 ${x + 15} 270 Z" fill="${c}"/><rect x="${x - 12}" y="267" width="28" height="5" rx="2" fill="${d}"/>`;
    else if (it.t === 'flats') s += `<ellipse cx="${x + 1}" cy="265" rx="14" ry="7" fill="${c}"/><circle cx="${x + 1}" cy="262" r="3" fill="${d}"/>` + (it.x ? emo(it.x, x + 1, 262, 9) : '');
    else if (it.t === 'sandal') s += `<ellipse cx="${x + 1}" cy="268" rx="14" ry="5" fill="${c}"/><path d="M${x - 8} 266 L${x + 1} 258 L${x + 10} 266" stroke="${c}" stroke-width="3" fill="none"/>`;
    else if (it.t === 'roller') s += `<path d="M${x - 13} 266 Q${x - 13} 248 ${x} 248 Q${x + 15} 250 ${x + 15} 266 Z" fill="${c}"/><rect x="${x - 14}" y="264" width="30" height="5" fill="${d}"/><circle cx="${x - 7}" cy="274" r="5" fill="#ffd166"/><circle cx="${x + 9}" cy="274" r="5" fill="#ffd166"/>`;
  }
  return s;
}
