function drawNeck(it) {
  const c = it.c, d = shade(c, -35);
  switch (it.t) {
    case 'scarf': return `<path d="M70 128 Q100 144 130 128 L130 142 Q100 156 70 142 Z" fill="${c}"/><rect x="112" y="140" width="14" height="30" rx="4" fill="${d}"/>`;
    case 'bowtie': return `<path d="M100 138 L84 130 L84 146 Z" fill="${c}"/><path d="M100 138 L116 130 L116 146 Z" fill="${c}"/><circle cx="100" cy="138" r="4" fill="${d}"/>`;
    case 'pearl': { let s = ''; for (let i = 0; i <= 10; i++) { const x = 76 + i * 4.8, y = 134 + Math.sin(i / 10 * Math.PI) * 14; s += `<circle cx="${x}" cy="${y}" r="3.4" fill="#fff" stroke="#ddd"/>`; } return s; }
    case 'medal': return `<path d="M86 130 L100 160 L114 130" stroke="#3a86ff" stroke-width="6" fill="none"/><circle cx="100" cy="166" r="11" fill="${c}" stroke="${d}" stroke-width="2"/>` + emo('⭐', 100, 166, 10);
  }
  return '';
}
function drawHand(it) {
  if (it.t === 'balloon') return `<line x1="137" y1="198" x2="164" y2="96" stroke="#555" stroke-width="1.5"/><ellipse cx="166" cy="74" rx="20" ry="24" fill="${it.c}"/><ellipse cx="159" cy="64" rx="5" ry="8" fill="#fff" opacity=".5"/>`;
  if (it.t === 'wand') return `<line x1="137" y1="204" x2="158" y2="150" stroke="${shade(it.c, -30)}" stroke-width="4" stroke-linecap="round"/>` + emo(it.x, 160, 142, 24);
  if (it.t === 'pet') return emo(it.x, 160, 238, 36);
  return emo(it.x, 146, 204, 30);
}
function drawBack(it, part) {
  const [defs, c] = fillOf(it.c, false);
  if (part === 'back') {
    switch (it.t) {
      case 'backpack': return `<rect x="58" y="140" width="84" height="60" rx="14" fill="${it.c}"/>`;
      case 'cape': return `<path d="M70 130 L36 258 Q100 272 164 258 L130 130 Z" fill="${c}"/>`;
      case 'wings': return defs + `<ellipse cx="54" cy="150" rx="40" ry="26" fill="${c}" opacity=".85" transform="rotate(-25 54 150)"/><ellipse cx="146" cy="150" rx="40" ry="26" fill="${c}" opacity=".85" transform="rotate(25 146 150)"/><ellipse cx="60" cy="192" rx="26" ry="16" fill="${c}" opacity=".75" transform="rotate(20 60 192)"/><ellipse cx="140" cy="192" rx="26" ry="16" fill="${c}" opacity=".75" transform="rotate(-20 140 192)"/>`;
      case 'angel': { let s = ''; for (let i = 0; i < 4; i++) s += `<ellipse cx="${56 - i * 6}" cy="${142 + i * 12}" rx="${34 - i * 4}" ry="10" fill="#fff" stroke="#e5e5e5" transform="rotate(-20 ${56 - i * 6} ${142 + i * 12})"/><ellipse cx="${144 + i * 6}" cy="${142 + i * 12}" rx="${34 - i * 4}" ry="10" fill="#fff" stroke="#e5e5e5" transform="rotate(20 ${144 + i * 6} ${142 + i * 12})"/>`; return s; }
      case 'jetpack': return `<rect x="46" y="140" width="22" height="52" rx="10" fill="${c}"/><rect x="132" y="140" width="22" height="52" rx="10" fill="${c}"/>` + emo('🔥', 57, 204, 16) + emo('🔥', 143, 204, 16);
    }
    return '';
  }
  if (it.t === 'backpack') return `<rect x="72" y="134" width="7" height="52" rx="3" fill="${shade(it.c, -30)}"/><rect x="121" y="134" width="7" height="52" rx="3" fill="${shade(it.c, -30)}"/>`;
  if (it.t === 'cape') return `<circle cx="78" cy="136" r="5" fill="#ffd166"/><circle cx="122" cy="136" r="5" fill="#ffd166"/>`;
  return '';
}
