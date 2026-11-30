/* Vẽ thú cưng: loài (pet/parts.js) + hình dạng theo cấp + hiệu ứng theo độ hiếm. */
function petForm(lv) { let f = 0; PET_FORMS.forEach(([min], i) => { if (lv >= min) f = i; }); return f; }
const PET_GLOW = { s: null, c: null, r: '#4cc9f0', e: '#b388ff', l: '#ffd166' };
function petSparkles(col, n) {
  let s = '';
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .4, x = 60 + Math.cos(a) * 50, y = 60 + Math.sin(a) * 46; s += `<path class="pspark" style="animation-delay:${(i * .37).toFixed(2)}s" d="${starP(x, y, 5, 2)}" fill="${col}"/>`; }
  return s;
}
function petFace(p, sp) {
  const f = Object.assign({ ey: 50, ex: 11, my: 64 }, sp.face), cool = p.style === 'cool';
  let s = '';
  [-1, 1].forEach(k => {
    const x = 60 + k * f.ex;
    s += cool ? ell(x, f.ey, 4.5, 4.5, INK) + `<path d="M${x - 6 * k} ${f.ey - 9} L${x + 5 * k} ${f.ey - 6}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`
      : ell(x, f.ey, 5, 6, INK);
    s += `<circle cx="${x + 1.6}" cy="${f.ey - 2}" r="1.9" fill="#fff"/><circle cx="${x - 1.5}" cy="${f.ey + 2}" r=".9" fill="#fff"/>`;
  });
  if (!cool) s += mirror(ell(60 - f.ex - 7, f.ey + 9, 4.5, 2.6, PK, 'opacity=".8"'));
  if (!sp.noMouth) s += sp.mouth === 'wide' ? `<path d="M48 ${f.my - 2} Q60 ${f.my + 6} 72 ${f.my - 2}" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`
    : `<path d="M55 ${f.my - 1} Q57.5 ${f.my + 3} 60 ${f.my - 1} Q62.5 ${f.my + 3} 65 ${f.my - 1}" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  return s;
}
// Phụ kiện theo hình dạng: Lớn = nơ (cute) / khăn (ngầu); Tối thượng = vương miện
function petGear(p, form, sp) {
  let s = '';
  if (form >= 1) s += p.style === 'cute' ? `<g transform="translate(${sp.face && sp.face.ey > 60 ? 84 : 80} ${sp.face && sp.face.ey > 60 ? 50 : 30})">${pth('M0 0 L-9 -6 L-9 6 Z', '#ff4d8d')}${pth('M0 0 L9 -6 L9 6 Z', '#ff4d8d')}<circle r="3" fill="#ff8fab"/></g>`
    : sp.noFeet ? '' : `<path d="M40 72 Q60 80 80 72 L80 77 Q60 85 40 77 Z" fill="#e63946"/>${pth('M70 77 L76 90 L68 88 Z', '#c1121f')}`;
  if (form >= 3) s += `<g transform="translate(60 ${sp.face && sp.face.ey > 60 ? 34 : 20})">${pth('M-12 4 L-14 -8 L-6 -2 L0 -12 L6 -2 L14 -8 L12 4 Z', '#ffd166', 'stroke="#f4a100" stroke-width="1.2"')}<circle cy="-1" r="2.6" fill="#e63946"/></g>`;
  return s;
}
// Lớp mặt ẩn cho hoạt hình: nhắm mắt, mắt cười (bật bằng CSS)
function petFaceFx(sp, c) {
  const f = Object.assign({ ey: 50, ex: 11 }, sp.face), eye = (cls, d) => `<g class="${cls}">${[-1, 1].map(k => { const x = 60 + k * f.ex; return ell(x, f.ey - 1, 7.5, 9, c) + `<path d="${d(x)}" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }).join('')}</g>`;
  return eye('p-closed', x => `M${x - 6} ${f.ey} Q${x} ${f.ey + 4} ${x + 6} ${f.ey}`) + eye('p-happy', x => `M${x - 6} ${f.ey + 2} Q${x} ${f.ey - 6} ${x + 6} ${f.ey + 2}`);
}
// opts.silh: bóng đen (chưa có) · opts.still: không chuyển động · opts.anim: tách đuôi (.p-tail), đầu (.p-head) và lớp mặt để làm hành động
function petSVG(id, lv = 1, opts = {}) {
  const p = PET_BY_ID[id]; if (!p) return '';
  const sp = PET_SP[p.sp], form = petForm(lv), c = p.c, c2 = p.c2, d = shade(c, -45), g = uid();
  const glow = PET_GLOW[p.r] || (form >= 2 ? (p.style === 'cute' ? '#ffafcc' : '#90e0ef') : null);
  const scale = [.8, .9, 1, 1][form];
  let s = '';
  if (glow && (form >= 2 || p.r === 'e' || p.r === 'l')) s += `<defs><radialGradient id="${g}"><stop offset="0" stop-color="${glow}" stop-opacity=".75"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs><circle class="paura" cx="60" cy="64" r="56" fill="url(#${g})"/>`;
  if (p.r === 'l') s += `<g class="prays" style="transform-origin:60px 64px">${Array.from({ length: 12 }, (_, i) => `<path d="M60 64 L${60 + Math.cos(i / 6 * Math.PI) * 60} ${64 + Math.sin(i / 6 * Math.PI) * 60} L${60 + Math.cos((i + .3) / 6 * Math.PI) * 60} ${64 + Math.sin((i + .3) / 6 * Math.PI) * 60} Z" fill="${glow}" opacity=".25"/>`).join('')}</g>`;
  let b = '';
  if (p.r === 'l' && p.sp !== 'bun') b += mirror(pth('M38 80 Q4 58 10 40 Q22 52 30 50 Q20 62 40 72 Z', p.sp === 'dragon' ? d : c2, `stroke="${d}" stroke-width="1.2"`));
  const A = opts.anim && !opts.silh;
  b += sp.tail ? (A ? `<g class="p-tail">${sp.tail(c, c2, d)}</g>` : sp.tail(c, c2, d)) : '';
  b += sp.body ? sp.body(c, c2, d) : ell(60, 86, 23, 18, c) + ell(60, 90, 14, 11, c2) + (sp.belly ? sp.belly(c, c2, d) : '');
  if (!sp.noFeet) b += mirror(ell(48, 103, 8, 4.5, d));
  let h = sp.back ? sp.back(c, c2, d) : '';
  h += sp.head ? sp.head(c, c2, d) : `<circle cx="60" cy="50" r="26" fill="${c}"/>`;
  h += sp.front ? sp.front(c, c2, d) : '';
  h += petFace(p, sp) + (A ? petFaceFx(sp, p.sp === 'owl' ? c2 : c) : '') + petGear(p, form, sp) + (sp.top ? sp.top(c, c2, d) : '');
  b += A ? `<g class="p-head">${h}</g>` : h;
  s += `<g class="pbody"><g transform="translate(60 106) scale(${scale}) translate(-60 -106)">${b}</g></g>`;
  if (p.r === 'e' || p.r === 'l' || form >= 2) s += petSparkles(p.r === 'l' ? '#ffd166' : p.r === 'e' ? '#c77dff' : '#ffffff', p.r === 'l' ? 8 : 5);
  const cls = ['pet', 'pet-' + p.r, form >= 2 || p.r === 'e' || p.r === 'l' ? 'pet-bob' : '', opts.silh ? 'pet-silh' : '', opts.still ? 'pet-still' : ''].join(' ');
  return `<svg class="${cls}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
