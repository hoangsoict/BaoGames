/* Vẽ quái (khung 120×120). Mỗi mẫu nhận màu chủ đề c. */
function monEyes(y, angry = true, glow) {
  const e = x => glow ? ell(x, y, 5, 4, glow) : ell(x, y, 5.5, 6.5, '#fff') + ell(x + 1, y + 1, 3, 3.6, INK) + `<circle cx="${x + 2}" cy="${y - 1}" r="1.1" fill="#fff"/>`;
  return e(48) + e(72) + (angry ? `<path d="M40 ${y - 10} L54 ${y - 6} M80 ${y - 10} L66 ${y - 6}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` : '');
}
const fangs = (y) => pth(`M52 ${y} L55 ${y + 6} L58 ${y} Z`, '#fff') + pth(`M62 ${y} L65 ${y + 6} L68 ${y} Z`, '#fff');
const MON_SP = {
  slime: c => ell(60, 108, 40, 6, 'rgba(0,0,0,.12)') + pth('M18 104 Q14 60 60 34 Q106 60 102 104 Q80 110 60 106 Q40 110 18 104 Z', c, `stroke="${shade(c, -40)}" stroke-width="2"`)
    + ell(42, 58, 8, 5, 'rgba(255,255,255,.55)', 'transform="rotate(-30 42 58)"') + monEyes(74, false) + `<path d="M52 90 Q60 96 68 90" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  imp: c => mirror(pth('M30 64 Q6 50 8 30 Q20 44 34 46 Z', shade(c, -30))) + ell(60, 108, 30, 5, 'rgba(0,0,0,.12)')
    + ell(60, 88, 24, 20, c) + `<circle cx="60" cy="56" r="28" fill="${c}"/>` + mirror(pth('M38 40 L30 14 L50 32 Z', '#ffe8a3') + pth('M33 54 L18 46 L34 62 Z', c))
    + monEyes(56) + `<path d="M48 72 Q60 80 72 72" stroke="${INK}" stroke-width="2.5" fill="none"/>` + fangs(73) + mirror(ell(48, 106, 8, 4, shade(c, -40))),
  golem: c => {
    const g = shade(c, -60), r = '#8d99ae';
    return ell(60, 110, 40, 5, 'rgba(0,0,0,.15)') + mirror(`<rect x="14" y="60" width="18" height="34" rx="7" fill="${r}"/>`) + `<rect x="26" y="40" width="68" height="66" rx="16" fill="${r}" stroke="#5c677d" stroke-width="2"/>`
      + `<rect x="36" y="18" width="48" height="36" rx="12" fill="#a3adc2" stroke="#5c677d" stroke-width="2"/>` + `<path d="M40 70 L50 78 L46 90 M78 60 L70 72 M62 96 L70 88" stroke="#5c677d" stroke-width="2" fill="none"/>`
      + mirror(`<circle cx="46" cy="76" r="5" fill="${c}"/>`) + monEyes(36, true, c) + `<rect x="50" y="44" width="20" height="4" rx="2" fill="${g}"/>`;
  },
  dragon: c => {
    const d = shade(c, -45);
    return mirror(pth('M36 64 Q-2 40 6 14 Q18 34 30 32 Q22 50 40 56 Z', d)) + ell(60, 112, 40, 5, 'rgba(0,0,0,.15)')
      + `<path d="M84 98 C110 100 114 80 106 70" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/>` + pth('M102 64 L116 60 L110 76 Z', d)
      + ell(60, 92, 28, 20, c) + ell(60, 96, 17, 13, '#ffe8a3') + `<circle cx="60" cy="54" r="30" fill="${c}"/>` + mirror(pth('M40 32 Q28 10 36 2 Q40 18 50 28 Z', '#fff3c4'))
      + ell(60, 70, 15, 9, shade(c, 30)) + mirror(ell(55, 68, 2, 1.5, INK)) + monEyes(50) + fangs(77)
      + `<g transform="translate(60 22)">${pth('M-14 4 L-16 -8 L-7 -2 L0 -13 L7 -2 L16 -8 L14 4 Z', '#ffd166', 'stroke="#f4a100" stroke-width="1.2"')}</g>` + mirror(ell(46, 110, 9, 4.5, d));
  },
};
function monsterSVG(sp, c) { return `<svg class="mon" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">${MON_SP[sp](c)}</svg>`; }
