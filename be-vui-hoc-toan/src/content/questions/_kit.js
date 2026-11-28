/* Bộ công cụ viết câu hỏi: định dạng số, sinh lựa chọn, hình minh họa.
   Mỗi hàm sinh đề nhận d = 1 (Dễ), 2 (Vừa), 3 (Khó) và trả về Q(câu hỏi, biểu thức, đáp án, lựa chọn, gợi ý, hình, số cột). */

// Định dạng số kiểu Việt Nam: 12 345 và 3,5
function fmtN(v, dp = 0) {
  v = +(+v).toFixed(dp);
  const neg = v < 0; v = Math.abs(v);
  let [i, d] = String(v).split('.');
  if (i.length > 4) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg ? '−' : '') + i + (d ? ',' + d : '');
}
function frac(n, d) { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : `${n}/${d}`; }

// 4 lựa chọn số quanh đáp án
function numCh(ans, dp = 0, extra = []) {
  const unit = Math.pow(10, -dp);
  const out = [+ans.toFixed(dp)];
  const add = v => { v = +(+v).toFixed(dp); if (out.length < 4 && v >= 0 && !out.some(o => Math.abs(o - v) < unit / 2)) out.push(v); };
  shuffle(extra).forEach(add);
  const mag = Math.max(unit, Math.pow(10, Math.floor(Math.log10(Math.max(Math.abs(ans), 1))) - 1));
  let g = 0;
  while (out.length < 4 && g++ < 200) add(ans + pick([1, 2, 3, -1, -2, -3]) * pick([unit, unit, mag, mag * 10 <= Math.abs(ans) ? mag * 10 : unit]));
  let k = 4; while (out.length < 4) add(ans + unit * k++);
  return shuffle(out.map(v => fmtN(v, dp)));
}
function strCh(ans, distract) {
  const out = [ans];
  shuffle(distract).forEach(x => { if (x && !/^0\/|\/1$|\/0$/.test(x) && out.length < 4 && !out.includes(x)) out.push(x); });
  const m = /^(\d+)\/(\d+)$/.exec(ans); let k = 1;
  while (out.length < 4 && k < 50) { // bù thêm lựa chọn nếu thiếu
    const c = m ? `${+m[1] + k}/${m[2]}` : /^\d+$/.test(ans) ? String(+ans + k) : ans + ' ' + '★'.repeat(k);
    if (!out.includes(c)) out.push(c); k++;
  }
  return shuffle(out);
}
const Q = (q, big, ans, ch, hint, vis = '', cols = 2) => ({ q, big, ans: String(ans), ch, hint, vis, cols });
const B = s => `<span class="blank">?</span>`; // ô trống
const NAMES = ['Lan', 'Minh', 'Bông', 'Tí', 'Na', 'Bin', 'Mai', 'Khoa', 'An', 'Hà', 'Nam', 'Vy'];
const two = () => { const a = pick(NAMES); return [a, pick(NAMES.filter(x => x !== a))]; };
const EMO = ['🍎', '🍓', '🐟', '🌸', '🚗', '⚽', '🍬', '🐥', '🍌', '⭐', '🎈', '🧁'];
const grp = (n, e, goneFrom = 1e9) => '<div class="grp">' + Array.from({ length: n }, (_, i) => `<span class="${i >= goneFrom ? 'gone' : ''}">${e}</span>`).join('') + '</div>';

function clockSVG(h, m) {
  const ha = ((h % 12) + m / 60) * 30 * Math.PI / 180, ma = m * 6 * Math.PI / 180;
  let nums = '';
  for (let i = 1; i <= 12; i++) { const a = i * 30 * Math.PI / 180; nums += `<text x="${80 + 58 * Math.sin(a)}" y="${80 - 58 * Math.cos(a) + 6}" font-size="17" font-weight="700" text-anchor="middle" fill="#2b2d42">${i}</text>`; }
  return `<svg viewBox="0 0 160 160" width="190" height="190"><circle cx="80" cy="80" r="75" fill="#fff" stroke="#4cc9f0" stroke-width="7"/>${nums}
  <line x1="80" y1="80" x2="${80 + 36 * Math.sin(ha)}" y2="${80 - 36 * Math.cos(ha)}" stroke="#ef476f" stroke-width="8" stroke-linecap="round"/>
  <line x1="80" y1="80" x2="${80 + 56 * Math.sin(ma)}" y2="${80 - 56 * Math.cos(ma)}" stroke="#2b2d42" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="80" cy="80" r="6" fill="#ffd166" stroke="#2b2d42" stroke-width="2"/></svg>`;
}
function shapeSVG(kind, w = 90) {
  const m = {
    tron: '<circle cx="50" cy="50" r="40" fill="#4cc9f0"/>',
    vuong: '<rect x="12" y="12" width="76" height="76" rx="4" fill="#ff7a59"/>',
    tamgiac: '<polygon points="50,8 92,88 8,88" fill="#2ec27e"/>',
    chunhat: '<rect x="4" y="25" width="92" height="50" rx="4" fill="#9b5de5"/>',
  };
  return `<svg viewBox="0 0 100 100" width="${w}" height="${w}">${m[kind]}</svg>`;
}
function rectSVG(a, b, unit, sq) {
  const W = sq ? 110 : 160, H = sq ? 110 : 90;
  return `<svg viewBox="0 0 220 150" width="240"><rect x="${110 - W / 2}" y="${75 - H / 2}" width="${W}" height="${H}" fill="#fff4d6" stroke="#ff7a59" stroke-width="4"/>
  <text x="110" y="${75 - H / 2 - 8}" text-anchor="middle" font-size="16" font-weight="700">${a} ${unit}</text>
  ${sq ? '' : `<text x="${110 + W / 2 + 6}" y="80" font-size="16" font-weight="700">${b} ${unit}</text>`}</svg>`;
}
function triSVG(a, h, unit) {
  return `<svg viewBox="0 0 220 150" width="240"><polygon points="30,125 190,125 90,25" fill="#dbfbe9" stroke="#2ec27e" stroke-width="4"/>
  <line x1="90" y1="25" x2="90" y2="125" stroke="#ef476f" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="110" y="145" text-anchor="middle" font-size="15" font-weight="700">đáy ${a} ${unit}</text>
  <text x="96" y="85" font-size="15" font-weight="700" fill="#ef476f">cao ${h} ${unit}</text></svg>`;
}
function trapSVG(a, b, h, unit) {
  return `<svg viewBox="0 0 220 160" width="240"><polygon points="20,125 200,125 150,35 70,35" fill="#ede1ff" stroke="#9b5de5" stroke-width="4"/>
  <line x1="70" y1="35" x2="70" y2="125" stroke="#ef476f" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="110" y="28" text-anchor="middle" font-size="15" font-weight="700">${b} ${unit}</text>
  <text x="110" y="148" text-anchor="middle" font-size="15" font-weight="700">${a} ${unit}</text>
  <text x="76" y="88" font-size="15" font-weight="700" fill="#ef476f">cao ${h}</text></svg>`;
}
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];


/* GEN: hàm sinh đề theo mã chủ đề; GRADES: danh sách chủ đề từng lớp. Mỗi file gradeN.js tự đăng ký vào đây. */
const GEN = {}, GRADES = {};
