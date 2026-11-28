function drawBg(it) {
  const b = BGS[it.c], id = uid();
  return gradDef(id, [b.a, b.b]) + `<rect width="200" height="300" fill="url(#${id})"/>` + (b.extra || '') +
    `<rect y="244" width="200" height="56" fill="${b.g}"/>` + b.deco.map(([e, x, y, s]) => emo(e, x, y, s)).join('');
}
function fillOf(c, vert = true) { // trả về [defs, fill]
  if (c === 'rainbow') { const id = uid(); return [gradDef(id, RAINBOW, vert), `url(#${id})`]; }
  if (c === 'galaxy') { const id = uid(); return [gradDef(id, ['#240046', '#5a189a', '#9d4edd', '#4cc9f0']), `url(#${id})`]; }
  return ['', c];
}

function drawTail(ch) {
  const c = ch.skin, k = ch.kind;
  if (k === 'cat') return `<path d="M124 196 Q170 196 164 150" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  if (k === 'fox') return `<path d="M120 196 Q178 210 172 150 Q150 170 120 180 Z" fill="${c}"/><path d="M168 158 Q174 150 172 146 Q160 156 160 160 Z" fill="#fff"/>`;
  if (k === 'dino' || k === 'dragon') return `<path d="M118 190 Q170 200 180 236 Q150 214 118 210 Z" fill="${c}"/>`;
  if (k === 'unicorn') return `<path d="M124 192 Q168 200 164 236" stroke="#c77dff" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M128 196 Q162 206 156 236" stroke="#ffafcc" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  if (k === 'bunny' || k === 'bear' || k === 'panda') return `<circle cx="128" cy="200" r="10" fill="${k === 'panda' ? ch.limb : c}"/>`;
  return '';
}
