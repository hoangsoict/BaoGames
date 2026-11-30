/* outfit: { slot: itemId } · opts.anim: tách đầu thành nhóm .av-head và thêm lớp mặt ẩn (nhắm mắt, cười, há miệng) cho hoạt hình ở trang chủ */
function avFaceFx(skin) {
  const eye = (cls, d) => `<g class="${cls}">${[82, 118].map(x => `<ellipse cx="${x}" cy="92" rx="12.5" ry="13.5" fill="${skin}"/><path d="${d(x)}" stroke="#2b2d42" stroke-width="3.2" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
  return eye('av-closed', x => `M${x - 9} 95 Q${x} 101 ${x + 9} 95`) + eye('av-happy', x => `M${x - 9} 98 Q${x} 86 ${x + 9} 98`)
    + `<g class="av-mouth"><ellipse cx="100" cy="121" rx="9" ry="8" fill="#7a1f2b"/><ellipse cx="100" cy="125" rx="5.5" ry="3.2" fill="#ff8fab"/></g>`;
}
function avatarSVG(outfit, mode = 'full', opts = {}) {
  _gid = _gid > 1e6 ? 0 : _gid;
  const o = {}; for (const k of SLOTS) if (outfit[k] && IT[outfit[k]]) o[k] = IT[outfit[k]];
  const ch = o.char || IT.ch_girl, skin = ch.skin, limb = ch.limb || skin;
  const face = mode === 'face';
  let s = '';
  if (!face && o.bg) s += drawBg(o.bg);
  if (!face && o.back) s += drawBack(o.back, 'back');
  const A = opts.anim && mode !== 'face', head = h => A ? `<g class="av-head">${h}</g>` : h;
  if (o.hair) s += head(drawHair(o.hair, 'back'));
  if (!face) {
    s += drawTail(ch);
    if (ch.kind === 'dragon') s += `<path d="M70 150 L30 120 L40 160 L24 168 L64 176 Z" fill="${shade(skin, -30)}"/><path d="M130 150 L170 120 L160 160 L176 168 L136 176 Z" fill="${shade(skin, -30)}"/>`;
    s += `<rect x="80" y="194" width="16" height="66" rx="7" fill="${limb}"/><rect x="104" y="194" width="16" height="66" rx="7" fill="${limb}"/><ellipse cx="88" cy="263" rx="11" ry="6" fill="${limb}"/><ellipse cx="112" cy="263" rx="11" ry="6" fill="${limb}"/>`;
    s += `<rect x="54" y="138" width="18" height="60" rx="9" fill="${limb}"/><rect x="128" y="138" width="18" height="60" rx="9" fill="${limb}"/><path d="M72 134 Q100 128 128 134 L130 199 L70 199 Z" fill="${skin}"/>`;
    if (o.dress) s += drawDress(o.dress);
    else { if (o.bottom) s += drawBottom(o.bottom); if (o.top) s += drawTop(o.top); }
    if (o.shoes) s += drawShoes(o.shoes);
    if (o.neck) s += drawNeck(o.neck);
    s += `<circle cx="63" cy="200" r="9" fill="${limb}"/><circle cx="137" cy="200" r="9" fill="${limb}"/>`;
    if (o.back) s += drawBack(o.back, 'front');
    if (o.hand) s += drawHand(o.hand);
  }
  let h = drawEars(ch) + `<circle cx="100" cy="88" r="50" fill="${skin}"/>` + drawFace(ch, o) + (A ? avFaceFx(skin) : '');
  if (o.glasses) h += drawGlasses(o.glasses);
  if (o.hair) h += drawHair(o.hair, 'front');
  if (ch.kind === 'unicorn') h += `<path d="M92 42 L100 2 L108 42 Z" fill="#ffd166" stroke="#f4a100" stroke-width="2"/><path d="M95 30 L105 26 M94 20 L104 16" stroke="#f4a100" stroke-width="2"/>`;
  if (o.hat) h += drawHat(o.hat);
  s += head(h);
  const vb = face ? '30 -2 140 148' : '0 0 200 300';
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" font-family="'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji',sans-serif">${s}</svg>`;
}
