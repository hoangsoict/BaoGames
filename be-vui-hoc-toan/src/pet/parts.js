/* Mẫu vẽ từng loài thú (khung 120×120, đầu tâm 60,50 bán kính 26, thân tâm 60,86).
   Mỗi loài: tail (sau thân), back (sau đầu), front (trước đầu, sau mặt), top (trên cùng), face: tuỳ chọn vị trí mặt.
   Mỗi hàm nhận (c màu chính, c2 màu phụ, d màu đậm). */
const PK = '#ffb3c6', OR = '#ff9f1c', INK = '#2b2d42';
const ell = (x, y, rx, ry, f, ex = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${ex}/>`;
const pth = (d, f, ex = '') => `<path d="${d}" fill="${f}" ${ex}/>`;
const mirror = s => s + `<g transform="translate(120 0) scale(-1 1)">${s}</g>`;
const triEars = (c, inner, tip) => mirror(pth('M36 38 L40 10 L57 27 Z', c) + pth('M40 32 L42 18 L51 28 Z', inner) + (tip ? pth('M38.5 20 L40 10 L45 15 Z', tip) : ''));
const bushyTail = (c, tip) => pth('M78 92 C102 96 108 70 96 58 C92 72 86 80 76 82 Z', c) + (tip ? pth('M96 58 C104 64 104 72 100 76 C98 68 96 64 92 62 Z', tip) : '');
const beak = (y, w = 6, h = 5) => pth(`M${60 - w} ${y} L${60 + w} ${y} L60 ${y + h} Z`, OR, 'stroke="#e07a00" stroke-width="1" stroke-linejoin="round"');
const sideWings = (c) => mirror(ell(36, 86, 7, 12, c, 'transform="rotate(20 36 86)"'));

const PET_SP = {
  dog: {
    tail: (c, c2, d) => `<path d="M80 90 Q96 86 92 70" stroke="${d}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    front: (c, c2, d) => mirror(ell(36, 48, 8, 16, d, 'transform="rotate(18 36 48)"')) + ell(60, 60, 11, 8, c2) + ell(60, 56, 4, 3, INK),
  },
  cat: {
    tail: (c, c2, d) => `<path d="M80 92 C100 92 100 70 92 62" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    back: (c) => triEars(c, PK),
    front: (c, c2, d) => [52, 60, 68].map(x => `<path d="M${x} 28 L${x} 35" stroke="${d}" stroke-width="3" stroke-linecap="round"/>`).join('') + ell(60, 57, 3, 2, PK)
      + mirror('<path d="M36 58 L46 59 M36 63 L46 62" stroke="#9a8c98" stroke-width="1.2"/>'),
  },
  chick: {
    tail: (c) => sideWings(c),
    top: (c, c2, d) => `<path d="M58 25 Q54 14 60 16 Q60 10 64 18" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    front: () => beak(56), noMouth: 1,
  },
  frog: {
    back: (c, c2) => mirror(`<circle cx="44" cy="30" r="11" fill="${c}"/>`),
    front: (c, c2) => ell(60, 66, 16, 6, c2), face: { ey: 30, ex: 16 }, mouth: 'wide',
  },
  hamster: {
    back: (c) => mirror(`<circle cx="40" cy="30" r="8" fill="${c}"/><circle cx="40" cy="30" r="4.5" fill="${PK}"/>`),
    front: (c, c2) => mirror(ell(43, 61, 11, 9, c2)) + ell(60, 58, 2.5, 2, PK),
  },
  duck: {
    tail: (c) => sideWings(c),
    top: () => '<path d="M60 25 Q64 14 70 18" stroke="#f4d35e" stroke-width="3" fill="none" stroke-linecap="round"/>',
    front: () => ell(60, 59, 12, 5, OR, 'stroke="#e07a00" stroke-width="1"'), noMouth: 1,
  },
  fox: {
    tail: (c, c2) => bushyTail(c, c2),
    back: (c, c2, d) => triEars(c, '#fff', INK),
    front: (c, c2) => pth('M34 52 Q46 72 60 66 Q74 72 86 52 Q74 62 60 58 Q46 62 34 52 Z', c2) + ell(60, 58, 3.5, 2.5, INK),
  },
  bunny: {
    tail: () => `<circle cx="82" cy="94" r="7" fill="#fff"/>`,
    back: (c, c2) => mirror(ell(48, 14, 7, 20, c, 'transform="rotate(-10 48 14)"') + ell(48, 15, 3.5, 14, c2, 'transform="rotate(-10 48 15)"')),
    front: () => ell(60, 57, 2.5, 2, PK),
  },
  owl: {
    tail: (c, c2, d) => sideWings(d),
    back: (c) => mirror(pth('M36 34 L38 18 L50 28 Z', c)),
    front: (c, c2) => mirror(`<circle cx="49" cy="50" r="10" fill="${c2}"/>`) + beak(56, 4, 6), noMouth: 1,
  },
  wolf: {
    tail: (c, c2, d) => bushyTail(d, c2),
    back: (c, c2, d) => triEars(c, d),
    front: (c, c2, d) => pth('M60 26 L55 36 L60 40 L65 36 Z', d) + pth('M34 54 Q46 74 60 66 Q74 74 86 54 Q74 64 60 59 Q46 64 34 54 Z', c2) + ell(60, 58, 3.5, 2.5, INK),
  },
  unicorn: {
    tail: () => RAINBOW.slice(0, 4).map((col, i) => `<path d="M78 ${88 + i * 2} Q${98 + i * 3} ${84 - i * 4} ${92 + i * 2} ${66 + i * 3}" stroke="${col}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join(''),
    back: (c) => mirror(pth('M40 34 L42 20 L52 28 Z', c)),
    front: () => ['#ffafcc', '#cdb4db', '#a2d2ff', '#bde0fe'].map((col, i) => `<circle cx="${42 + i * 4}" cy="${28 + i * 2}" r="7" fill="${col}"/>`).join(''),
    top: () => pth('M60 4 L54 27 L66 27 Z', '#ffd166', 'stroke="#f4a100" stroke-width="1"') + '<path d="M56 20 L64 17 M57 13 L63 10" stroke="#f4a100" stroke-width="1.5"/>',
  },
  turtle: {
    body: (c, c2, d) => ell(60, 88, 32, 22, c2) + [[48, 82], [72, 82], [60, 92], [60, 74]].map(([x, y]) => `<polygon points="${x - 7},${y} ${x - 3.5},${y - 6} ${x + 3.5},${y - 6} ${x + 7},${y} ${x + 3.5},${y + 6} ${x - 3.5},${y + 6}" fill="${shade(c2, 30)}"/>`).join('')
      + ell(60, 104, 30, 5, shade(c2, -25)),
    front: () => '',
  },
  dragon: {
    tail: (c, c2, d) => `<path d="M80 94 C100 96 104 80 98 70" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/>` + pth('M94 66 L106 64 L100 76 Z', d),
    back: (c, c2, d) => mirror(pth('M42 30 Q34 14 40 6 Q42 18 50 26 Z', d)),
    front: (c, c2) => ell(60, 60, 12, 8, c2) + mirror(ell(55, 59, 1.5, 1.2, INK)),
    belly: (c, c2, d) => [80, 87, 94].map(y => `<path d="M50 ${y} Q60 ${y + 3} 70 ${y}" stroke="${d}" stroke-width="1.5" fill="none"/>`).join(''),
  },
  phoenix: {
    tail: (c, c2) => [0, 1, 2].map(i => pth(`M74 92 Q${100 + i * 4} ${96 - i * 12} ${96 + i * 6} ${70 - i * 6} Q${92 + i * 2} ${86 - i * 6} 74 88 Z`, i % 2 ? c2 : c)).join(''),
    top: (c, c2) => [-8, 0, 8].map(dx => pth(`M${60 + dx} 26 Q${56 + dx * 1.6} 12 ${60 + dx * 1.4} 4 Q${66 + dx * 1.4} 14 ${62 + dx} 26 Z`, dx ? c2 : c)).join(''),
    front: () => beak(56), noMouth: 1,
  },
  bun: {
    body: () => '', noFeet: 1,
    head: (c, c2, d) => pth('M24 84 Q22 50 60 40 Q98 50 96 84 Q96 100 60 100 Q24 100 24 84 Z', c, `stroke="${shade(c, -25)}" stroke-width="1.5"`)
      + [-14, -7, 0, 7, 14].map(dx => `<path d="M${60 + dx * 2.2} 52 Q${60 + dx} 46 60 40" stroke="${shade(c, -30)}" stroke-width="1.5" fill="none"/>`).join('') + `<circle cx="60" cy="40" r="3" fill="${shade(c, -20)}"/>`,
    top: () => '<ellipse cx="60" cy="24" rx="16" ry="5" fill="none" stroke="#ffd166" stroke-width="4"/>',
    tail: (c) => mirror(pth('M28 70 Q8 56 10 76 Q14 86 28 80 Z', '#fff', 'stroke="#e0e7ff" stroke-width="1.5"')),
    face: { ey: 72, ex: 12, my: 84 },
  },
};
