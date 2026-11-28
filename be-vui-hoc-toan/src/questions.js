/* ===================== TIỆN ÍCH ===================== */
const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const lcm = (a, b) => a / gcd(a, b) * b;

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

/* ===================== NGÂN HÀNG CÂU HỎI =====================
   Mỗi hàm nhận d = 1 (Dễ), 2 (Vừa), 3 (Khó)                      */
const GEN = {
  /* ---------- LỚP 1 ---------- */
  g1_add(d) {
    let a, b;
    if (d === 1) { a = R(0, 9); b = R(1, 10 - a); }
    else if (d === 2) { a = R(10, 18); b = R(1, 9 - (a % 10)); if (b < 1) { a = 11; b = R(1, 8); } }
    else { a = R(10, 88); const at = Math.floor(a / 10), au = a % 10; b = R(0, 9 - at) * 10 + R(0, 9 - au); if (b < 1) b = 1; if ((a % 10) + 1 > 9 && b === 1) { a -= 1; } }
    const s = a + b, e = pick(EMO);
    return Q('Gộp lại được bao nhiêu?', `${a} + ${b} = ${B()}`, s, numCh(s), s <= 10 ? 'Bé đếm tất cả các hình nhé!' : 'Cộng hàng đơn vị trước, rồi đến hàng chục.',
      s <= 10 ? grp(a, e) + '<span class="op">+</span>' + grp(b, e) : '');
  },
  g1_sub(d) {
    let a, b;
    if (d === 1) { a = R(2, 10); b = R(1, a - 1); }
    else if (d === 2) { a = R(11, 20); b = Math.random() < .3 ? 10 : R(1, Math.max(1, a % 10)); if (b > a) b = 1; }
    else { a = R(20, 99); b = R(0, Math.floor(a / 10) - 1) * 10 + R(0, a % 10); if (b < 1) b = 1; }
    const s = a - b, e = pick(['🎈', '🍪', '🐦', '🍭', '🫧']);
    return Q(`Có ${a}, bớt đi ${b}. Còn lại bao nhiêu?`, `${a} − ${b} = ${B()}`, s, numCh(s), a <= 10 ? 'Bé đếm những hình còn sáng nhé!' : 'Trừ hàng đơn vị trước, rồi hàng chục.', a <= 10 ? grp(a, e, a - b) : '');
  },
  g1_cmp(d) {
    const m = [10, 20, 100][d - 1]; const a = R(0, m), b = Math.random() < .2 ? a : R(0, m);
    const ans = a > b ? '>' : a < b ? '<' : '=';
    return Q('Chọn dấu đúng: > (lớn hơn), < (bé hơn), = (bằng)', `${a} ${B()} ${b}`, ans, ['>', '<', '='], 'Miệng cá sấu 🐊 luôn há về phía số LỚN hơn!', '', 3);
  },
  g1_count(d) {
    const lim = [10, 15, 20][d - 1], n = R(3, lim), e = pick(EMO);
    return Q(`Có bao nhiêu ${e}?`, '', n, numCh(n), 'Đếm từng hình một, chỉ tay theo nha!', `<div class="grp wide">${Array.from({ length: n }, () => `<span>${e}</span>`).join('')}</div>`);
  },
  g1_near(d) {
    const m = [10, 20, 99][d - 1]; const n = R(1, m - 1); const after = Math.random() < .5;
    const ans = after ? n + 1 : n - 1;
    return Q(`Số liền ${after ? 'sau' : 'trước'} của ${n} là số nào?`, after ? `${n}, ${B()}` : `${B()}, ${n}`, ans, numCh(ans, 0, [n, after ? n - 1 : n + 1, ans + 10]), after ? 'Liền sau là thêm 1.' : 'Liền trước là bớt 1.');
  },
  g1_seq(d) {
    const st = pick([[1, 2], [2, 5], [5, 10]][d - 1]); const len = 5;
    const start = R(0, Math.max(0, [20, 50, 100][d - 1] - st * (len - 1)));
    const seq = Array.from({ length: len }, (_, i) => start + st * i), hide = R(1, len - 1), ans = seq[hide];
    return Q('Số nào còn thiếu trong dãy?', seq.map((v, i) => i === hide ? B() : v).join(', '), ans, numCh(ans), `Mỗi bước tăng ${st} đơn vị đó!`);
  },
  g1_shape(d) {
    const names = { tron: 'Hình tròn', vuong: 'Hình vuông', tamgiac: 'Hình tam giác', chunhat: 'Hình chữ nhật' };
    const keys = Object.keys(names);
    if (d === 1) { const k = pick(keys); return Q('Đây là hình gì?', '', names[k], shuffle(Object.values(names)), 'Hình tam giác có 3 cạnh, hình vuông có 4 cạnh bằng nhau.', shapeSVG(k, 120)); }
    const k = pick(keys); const arr = []; let cnt = 0;
    for (let i = 0; i < (d === 2 ? 7 : 10); i++) { const s = Math.random() < .4 ? k : pick(keys); if (s === k) cnt++; arr.push(s); }
    if (!cnt) { arr[0] = k; cnt = 1; }
    return Q(`Có bao nhiêu ${names[k].toLowerCase()}?`, '', cnt, numCh(cnt), 'Bé chỉ tay đếm từng hình nhé.', `<div class="grp wide">${shuffle(arr).map(s => shapeSVG(s, 48)).join('')}</div>`);
  },
  g1_word(d) {
    const m = [10, 20, 99][d - 1]; const [n, n2] = two();
    const T = [
      () => { const a = R(1, m - 1), b = R(1, Math.min(9, m - a)); return [`${n} có ${a} quả táo 🍎. Mẹ cho thêm ${b} quả. Hỏi ${n} có tất cả bao nhiêu quả táo?`, a + b, 'Có thêm → làm phép cộng.']; },
      () => { const a = R(3, m), b = R(1, Math.min(9, a - 1)); return [`Trên cây có ${a} con chim 🐦. ${b} con bay đi. Hỏi trên cây còn lại mấy con chim?`, a - b, 'Bay đi → làm phép trừ.']; },
      () => { const a = R(1, m - 1), b = R(1, Math.min(9, m - a)); return [`${n} có ${a} viên bi, ${n2} có ${b} viên bi. Cả hai bạn có bao nhiêu viên bi?`, a + b, 'Cả hai → gộp lại.']; },
      () => { const a = R(3, m), b = R(1, Math.min(9, a - 1)); return [`${n} có ${a} cái kẹo 🍬, ${n} cho ${n2} ${b} cái. Hỏi ${n} còn mấy cái kẹo?`, a - b, 'Cho đi → bớt đi.']; },
    ];
    const [s, ans, h] = pick(T)();
    return Q(s, '', ans, numCh(ans), h);
  },

  /* ---------- LỚP 2 ---------- */
  g2_add(d) {
    if (d === 3) { const a = R(100, 699), b = R(100, 999 - a); return Q('Tính:', `${a} + ${b} = ${B()}`, a + b, numCh(a + b, 0, [a + b + 10, a + b - 10, a + b + 100]), 'Cộng lần lượt hàng đơn vị, chục, trăm. Nhớ 1 khi tổng ≥ 10.'); }
    const au = R(2, 9), bu = R(10 - au, 9), at = R(1, d === 1 ? 5 : 7), bt = R(0, 8 - at);
    const a = at * 10 + au, b = bt * 10 + bu, s = a + b;
    return Q('Tính (có nhớ):', `${a} + ${b} = ${B()}`, s, numCh(s, 0, [s - 10, s + 10, s - 1]), `${au} + ${bu} = ${au + bu}, viết ${(au + bu) % 10} nhớ 1.`);
  },
  g2_sub(d) {
    if (d === 3) { const a = R(300, 999), b = R(100, a - 50); return Q('Tính:', `${a} − ${b} = ${B()}`, a - b, numCh(a - b, 0, [a - b + 10, a - b - 10]), 'Trừ lần lượt từ hàng đơn vị. Mượn 1 chục khi cần.'); }
    const at = R(3, 9), au = R(0, 7), bu = R(au + 1, 9), bt = R(d === 1 ? 0 : 1, at - 2);
    const a = at * 10 + au, b = bt * 10 + bu;
    return Q('Tính (có nhớ):', `${a} − ${b} = ${B()}`, a - b, numCh(a - b, 0, [a - b + 10, a - b - 10]), `${au} không trừ được ${bu}, lấy ${au + 10} − ${bu} = ${au + 10 - bu}, nhớ 1.`);
  },
  g2_mul(d) {
    const t = pick(d === 1 ? [2, 5] : [2, 3, 4, 5]), k = R(1, 10);
    if (d === 3 && Math.random() < .6) return Q('Tìm thừa số còn thiếu:', `${t} × ${B()} = ${t * k}`, k, numCh(k, 0, [k + 1, k - 1, t]), `Nhẩm bảng nhân ${t}: ${t} nhân mấy bằng ${t * k}?`);
    return Q(`Bảng nhân ${t}:`, `${t} × ${k} = ${B()}`, t * k, numCh(t * k, 0, [t * k + t, t * k - t, t + k]), `${t} × ${k} là ${k} lần số ${t} cộng lại.`, k <= 5 && d === 1 ? Array.from({ length: k }, () => grp(t, '🍪')).join('') : '');
  },
  g2_div(d) {
    const t = pick(d === 1 ? [2, 5] : [2, 3, 4, 5]), k = R(1, 10);
    return Q(`Bảng chia ${t}:`, `${t * k} : ${t} = ${B()}`, k, numCh(k, 0, [k + 1, k - 1, t * k - t]), `Nhớ bảng nhân: ${t} × ? = ${t * k}`);
  },
  g2_clock(d) {
    const h = R(1, 12), m = d === 1 ? 0 : d === 2 ? pick([0, 30]) : pick([0, 15, 30, 45]);
    const txt = (H, M) => M === 0 ? `${H} giờ` : `${H} giờ ${M} phút`;
    const ans = txt(h, m), hh = h % 12 + 1;
    const dis = [txt(hh, m), txt(h, m === 30 ? 0 : 30), txt(m === 0 ? 12 : Math.max(1, m / 5), h * 5 % 60), txt(h === 1 ? 2 : h - 1, m), txt(h, m === 15 ? 45 : 15)];
    return Q('Đồng hồ chỉ mấy giờ?', '', ans, strCh(ans, dis.filter(x => x !== ans)), 'Kim ngắn (đỏ) chỉ giờ, kim dài chỉ phút. Kim dài ở số 6 là 30 phút.', clockSVG(h, m));
  },
  g2_unit(d) {
    const T = [
      () => ['Đổi đơn vị:', `1 m = ${B()} cm`, 100, 'Mét lớn hơn xăng-ti-mét 100 lần.'],
      () => ['Đổi đơn vị:', `1 dm = ${B()} cm`, 10, '1 đề-xi-mét bằng 10 xăng-ti-mét.'],
      () => ['Đổi đơn vị:', `1 m = ${B()} dm`, 10, '1 mét bằng 10 đề-xi-mét.'],
      () => { const a = R(2, 9); return ['Đổi đơn vị:', `${a} dm = ${B()} cm`, a * 10, '1 dm = 10 cm.']; },
      () => { const a = R(10, 60), b = R(5, 35); return ['Tính:', `${a} cm + ${b} cm = ${B()} cm`, a + b, 'Cộng số rồi giữ nguyên đơn vị.']; },
      () => { const a = R(15, 50), b = R(5, 30); return [`Bao gạo nặng ${a} kg, bao đường nặng ${b} kg. Cả hai bao nặng bao nhiêu ki-lô-gam?`, '', a + b, 'Cả hai → cộng lại.']; },
      () => { const a = R(10, 30), b = R(2, 9); return [`Can to có ${a} lít nước, đã rót ra ${b} lít. Can còn bao nhiêu lít?`, '', a - b, 'Rót ra → trừ đi.']; },
    ];
    const [q, big, ans, h] = pick(d === 1 ? T.slice(0, 4) : T)();
    return Q(q, big, ans, numCh(ans, 0, [ans + 10, ans - 10, ans * 10]), h);
  },
  g2_cmp(d) {
    const m = [100, 1000, 1000][d - 1];
    if (d === 3) { const arr = new Set(); while (arr.size < 4) arr.add(R(100, 999)); const a = [...arr], mx = Math.max(...a); return Q('Số nào LỚN NHẤT?', '', mx, shuffle(a.map(String)), 'So sánh hàng trăm trước, rồi đến hàng chục, hàng đơn vị.'); }
    const a = R(10, m - 1), b = Math.random() < .15 ? a : R(10, m - 1); const ans = a > b ? '>' : a < b ? '<' : '=';
    return Q('Chọn dấu đúng:', `${a} ${B()} ${b}`, ans, ['>', '<', '='], 'So sánh từ hàng cao nhất. Số nào nhiều chữ số hơn thì lớn hơn.', '', 3);
  },
  g2_word(d) {
    const [n, n2] = two(); const T = [
      () => { const a = R(20, 60), b = R(5, 25); return [`${n} cao ${a + b} cm, ${n2} thấp hơn ${n} ${b} cm. Hỏi ${n2} cao bao nhiêu xăng-ti-mét?`, a, 'Thấp hơn → làm phép trừ.']; },
      () => { const a = R(15, 50), b = R(5, 30); return [`Lớp 2A có ${a} bạn, lớp 2B nhiều hơn lớp 2A ${b} bạn. Hỏi lớp 2B có bao nhiêu bạn?`, a + b, 'Nhiều hơn → làm phép cộng.']; },
      () => { const t = pick([2, 5, 3, 4]), k = R(2, 9); return [`Mỗi hộp có ${t} cái bánh. Hỏi ${k} hộp có bao nhiêu cái bánh?`, t * k, `Lấy ${t} × ${k}.`]; },
      () => { const t = pick([2, 5]), k = R(2, 10); return [`Có ${t * k} cái kẹo chia đều cho ${t} bạn. Mỗi bạn được mấy cái?`, k, `Chia đều → làm phép chia ${t * k} : ${t}.`]; },
    ];
    const [s, ans, h] = pick(d === 1 ? T.slice(0, 2) : T)();
    return Q(s, '', ans, numCh(ans), h);
  },

  /* ---------- LỚP 3 ---------- */
  g3_mul(d) {
    const t = d === 1 ? R(2, 5) : R(6, 9), k = R(1, 10);
    if (d === 3 && Math.random() < .5) return Q('Tìm số còn thiếu:', `${B()} × ${k} = ${t * k}`, t, numCh(t, 0, [t + 1, t - 1, k]), `Lấy ${t * k} : ${k}.`);
    return Q(`Bảng nhân ${t}:`, `${t} × ${k} = ${B()}`, t * k, numCh(t * k, 0, [t * k + t, t * k - t, t * (k + 1)]), `${t} × ${k} = ${t} × ${k - 1} + ${t}`);
  },
  g3_div(d) {
    const t = d === 1 ? R(2, 5) : R(6, 9), k = R(1, 10);
    return Q(`Bảng chia ${t}:`, `${t * k} : ${t} = ${B()}`, k, numCh(k, 0, [k + 1, k - 1]), `Nhẩm: ${t} × ? = ${t * k}`);
  },
  g3_big(d) {
    let a, b;
    if (d === 1) { a = R(11, 44); b = 2; } else if (d === 2) { a = R(12, 99); b = R(3, 9); } else { a = R(105, 999); b = R(2, 9); }
    if (Math.random() < .35) { const q = R(d === 3 ? 100 : 11, d === 3 ? 999 : 99), t = R(2, 9); return Q('Tính:', `${q * t} : ${t} = ${B()}`, q, numCh(q, 0, [q + 1, q + 10, q - 10]), 'Chia lần lượt từ hàng cao nhất.'); }
    return Q('Tính:', `${a} × ${b} = ${B()}`, a * b, numCh(a * b, 0, [a * b + 10, a * b - 10, a * b + b]), 'Nhân lần lượt từ hàng đơn vị, nhớ sang hàng tiếp theo.');
  },
  g3_rem(d) {
    const t = R(2, d === 1 ? 5 : 9), q = R(2, d === 3 ? 99 : 9), r = R(1, t - 1), n = q * t + r;
    const s = (a, b) => `${a} dư ${b}`;
    return Q('Phép chia có dư:', `${n} : ${t} = ${B()}`, s(q, r), strCh(s(q, r), [s(q + 1, r), s(q, r + 1 < t ? r + 1 : r - 1 || 0), s(q - 1, r + t), s(q, 0), s(q + 1, t - r)].filter(x => !/dư -|dư NaN/.test(x))), 'Số dư luôn bé hơn số chia nha!');
  },
  g3_expr(d) {
    const a = R(2, 30), b = R(2, 9), c = R(2, 9); let big, ans, h;
    const t = d === 1 ? R(0, 1) : R(0, 3);
    if (t === 0) { big = `${a} + ${b} × ${c}`; ans = a + b * c; h = 'Nhân, chia trước; cộng, trừ sau.'; }
    else if (t === 1) { const x = b * c + R(0, 20); big = `${x + a} − ${b} × ${c}`; ans = x + a - b * c; h = 'Nhân trước, trừ sau.'; }
    else if (t === 2) { big = `(${a} + ${b}) × ${c}`; ans = (a + b) * c; h = 'Trong ngoặc làm trước.'; }
    else { big = `${b * c * 2} : ${b} + ${a}`; ans = c * 2 + a; h = 'Chia trước, cộng sau.'; }
    return Q('Tính giá trị biểu thức:', big + ` = ${B()}`, ans, numCh(ans, 0, [t === 0 ? (a + b) * c : (a + b * c), ans + b, ans - c]), h);
  },
  g3_geo(d) {
    const a = R(4, 15), b = R(2, a - 1), s = R(3, 12);
    const T = [
      () => ['Tính chu vi hình chữ nhật:', `Chu vi = ${B()} cm`, 2 * (a + b), 'Chu vi HCN = (dài + rộng) × 2', rectSVG(a, b, 'cm'), [a * b, a + b, 2 * a + b]],
      () => ['Tính chu vi hình vuông:', `Chu vi = ${B()} cm`, 4 * s, 'Chu vi hình vuông = cạnh × 4', rectSVG(s, s, 'cm', 1), [s * s, 2 * s, s + 4]],
      () => ['Tính diện tích hình chữ nhật:', `Diện tích = ${B()} cm²`, a * b, 'Diện tích HCN = dài × rộng', rectSVG(a, b, 'cm'), [2 * (a + b), a + b, a * b + a]],
      () => ['Tính diện tích hình vuông:', `Diện tích = ${B()} cm²`, s * s, 'Diện tích hình vuông = cạnh × cạnh', rectSVG(s, s, 'cm', 1), [4 * s, 2 * s, s * s + s]],
    ];
    const [q, big, ans, h, vis, ex] = pick(d === 1 ? T.slice(0, 2) : T)();
    return Q(q, big, ans, numCh(ans, 0, ex), h, vis);
  },
  g3_times(d) {
    const a = R(2, 12), n = R(2, 9); const t = d === 1 ? R(0, 1) : R(0, 2);
    if (t === 0) return Q(`Gấp ${a} lên ${n} lần được bao nhiêu?`, '', a * n, numCh(a * n, 0, [a + n, a * n + a]), 'Gấp lên mấy lần → làm phép nhân.');
    if (t === 1) return Q(`Giảm ${a * n} đi ${n} lần được bao nhiêu?`, '', a, numCh(a, 0, [a * n - n, a + 1]), 'Giảm đi mấy lần → làm phép chia.');
    return Q(`Số ${a * n} gấp mấy lần số ${a}?`, '', n, numCh(n, 0, [a * n - a, n + 1]), `Lấy số lớn chia số bé: ${a * n} : ${a}.`);
  },
  g3_roman(d) {
    const n = R(1, d === 1 ? 10 : d === 2 ? 12 : 20);
    if (Math.random() < .5) return Q('Số La Mã này là số mấy?', ROMAN[n], n, numCh(n, 0, [n + 1, n - 1 || 3, n + 5]), 'I = 1, V = 5, X = 10. Số nhỏ đứng trước số lớn thì trừ đi.');
    const ds = [n + 1, n - 1, n + 2, n - 2].filter(x => x > 0 && x <= 21).map(x => ROMAN[x]);
    ds.push(n === 4 ? 'IIII' : n === 9 ? 'VIIII' : ROMAN[Math.min(21, n + 3)]);
    return Q(`Số ${n} viết bằng số La Mã là?`, '', ROMAN[n], strCh(ROMAN[n], ds), 'I = 1, V = 5, X = 10. IV = 4, IX = 9.');
  },
  g3_word(d) {
    const T = [
      () => { const t = R(3, 6), k = R(5, 9), s = R(2, t * k - 5); return [`Có ${t} thùng, mỗi thùng ${k} chai nước. Đã bán ${s} chai. Hỏi còn lại bao nhiêu chai?`, t * k - s, `Bước 1: ${t} × ${k}. Bước 2: trừ đi ${s}.`]; },
      () => { const n = pick([2, 3, 4, 5]), a = n * R(6, 15); return [`Cửa hàng có ${a} kg gạo, đã bán 1/${n} số gạo. Hỏi cửa hàng đã bán bao nhiêu ki-lô-gam?`, a / n, `1/${n} của ${a} là ${a} : ${n}.`]; },
      () => { const a = R(12, 40), n = R(2, 4); return [`Anh có ${a} viên bi, em có số bi gấp ${n} lần anh. Hỏi cả hai có bao nhiêu viên bi?`, a + a * n, `Em: ${a} × ${n}. Cả hai: cộng lại.`]; },
      () => { const w = R(3, 9), l = w + R(2, 8); return [`Một mảnh vườn hình chữ nhật dài ${l} m, rộng ${w} m. Tính chu vi mảnh vườn.`, 2 * (l + w), 'Chu vi = (dài + rộng) × 2']; },
    ];
    const [s, ans, h] = pick(T)();
    return Q(s, '', ans, numCh(ans), h);
  },

  /* ---------- LỚP 4 ---------- */
  g4_place(d) {
    const HANG = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn', 'triệu', 'chục triệu'];
    const len = d === 1 ? 6 : d === 2 ? 7 : 8;
    let digits; do { digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len); } while (false);
    const num = +digits.join(''); const pos = R(0, len - 1); const dg = digits[len - 1 - pos];
    if (d === 3 && Math.random() < .5) {
      const val = dg * Math.pow(10, pos);
      return Q(`Giá trị của chữ số ${dg} trong số ${fmtN(num)} là bao nhiêu?`, '', fmtN(val), strCh(fmtN(val), [fmtN(val * 10), fmtN(val * 100), fmtN(val * 1000), ...(val >= 10 ? [fmtN(val / 10)] : [])]), 'Xem chữ số đứng ở hàng nào rồi viết thêm số chữ số 0 tương ứng.');
    }
    return Q(`Trong số ${fmtN(num)}, chữ số ${dg} thuộc hàng nào?`, '', 'Hàng ' + HANG[pos], strCh('Hàng ' + HANG[pos], HANG.slice(0, len).filter((_, i) => i !== pos).map(x => 'Hàng ' + x)), 'Đếm từ phải sang trái: đơn vị, chục, trăm, nghìn, chục nghìn, trăm nghìn, triệu...');
  },
  g4_mul(d) {
    let a, b;
    if (d === 1) { a = R(12, 49); b = R(11, 29); } else if (d === 2) { a = R(102, 499); b = R(12, 39); } else { a = R(1000, 9999); b = pick([10, 100, 1000, 11]); }
    return Q('Tính:', `${fmtN(a)} × ${b} = ${B()}`, fmtN(a * b), numCh(a * b, 0, [a * b + a, a * b - a, a * b + 10]), b === 11 ? 'Nhân với 11: lấy số đó × 10 rồi cộng thêm chính nó.' : [10, 100, 1000].includes(b) ? 'Nhân với 10, 100, 1000: thêm 1, 2, 3 chữ số 0 vào bên phải.' : 'Nhân lần lượt với hàng đơn vị, hàng chục rồi cộng hai tích riêng.');
  },
  g4_div(d) {
    let t, q;
    if (d === 1) { t = R(2, 9); q = R(100, 999); } else if (d === 2) { t = R(11, 39); q = R(12, 99); } else { t = R(12, 99); q = R(101, 499); }
    return Q('Tính:', `${fmtN(q * t)} : ${t} = ${B()}`, q, numCh(q, 0, [q + 1, q - 1, q + 10]), 'Chia từ trái sang phải. Ước lượng thương rồi thử lại bằng phép nhân.');
  },
  g4_avg(d) {
    const n = d === 1 ? 2 : d === 2 ? 3 : 4; const avg = R(10, d === 3 ? 200 : 60);
    const arr = []; let s = 0; for (let i = 0; i < n - 1; i++) { const x = avg + R(-9, 9); arr.push(x); s += x; } arr.push(avg * n - s);
    return Q(`Tìm số trung bình cộng của: ${arr.join('; ')}`, '', avg, numCh(avg, 0, [avg * n, avg + 1, avg - 1]), `Cộng tất cả rồi chia cho ${n}.`);
  },
  g4_sumdiff(d) {
    const small = R(5, d === 3 ? 500 : 60), diff = R(2, d === 3 ? 200 : 30), big = small + diff, sum = big + small;
    const askBig = Math.random() < .5, ans = askBig ? big : small;
    return Q(`Tổng hai số là ${fmtN(sum)}, hiệu hai số là ${diff}. Tìm số ${askBig ? 'lớn' : 'bé'}.`, '', ans, numCh(ans, 0, [askBig ? small : big, (sum - diff), sum / 2 | 0]), askBig ? 'Số lớn = (tổng + hiệu) : 2' : 'Số bé = (tổng − hiệu) : 2');
  },
  g4_frac(d) {
    const t = d === 1 ? R(0, 1) : d === 2 ? R(1, 2) : R(2, 3);
    if (t === 0) { const den = R(3, 9), k = R(2, 5), num = R(1, den - 1); const a = frac(num, den); return Q('Rút gọn phân số:', `${num * k}/${den * k} = ${B()}`, a, strCh(a, [`${num * k}/${den}`, `${num}/${den * k}`, `${num + 1}/${den}`, `${num}/${den + 1}`].filter(x => x !== a)), 'Chia cả tử số và mẫu số cho cùng một số.'); }
    if (t === 1) { const den = R(4, 12), a = R(1, den - 1), b = R(1, den - 1); const ans = a > b ? '>' : a < b ? '<' : '='; return Q('So sánh hai phân số cùng mẫu:', `${a}/${den} ${B()} ${b}/${den}`, ans, ['>', '<', '='], 'Cùng mẫu số: tử số nào lớn hơn thì phân số đó lớn hơn.', '', 3); }
    if (t === 2) { const den = R(5, 12), a = R(1, den - 2), b = R(1, den - 1 - a); const ans = frac(a + b, den); return Q('Cộng hai phân số cùng mẫu:', `${a}/${den} + ${b}/${den} = ${B()}`, ans, strCh(ans, [`${a + b}/${den * 2}`, frac(a + b + 1, den), frac(a * b, den), frac(Math.abs(a - b) || 1, den)].filter(x => x !== ans)), 'Cộng tử số, giữ nguyên mẫu số rồi rút gọn nếu được.'); }
    const d1 = pick([2, 3, 4, 5]), d2 = pick([2, 3, 4, 6].filter(x => x !== d1)), a = R(1, d1 - 1), b = R(1, d2 - 1);
    const ans = frac(a * d2 + b * d1, d1 * d2);
    return Q('Cộng hai phân số khác mẫu:', `${a}/${d1} + ${b}/${d2} = ${B()}`, ans, strCh(ans, [`${a + b}/${d1 + d2}`, frac(a + b, d1 * d2), frac(a * d2 + b * d1 + 1, d1 * d2), frac(a * b, d1 * d2)].filter(x => x !== ans)), 'Quy đồng mẫu số trước, rồi cộng tử số.');
  },
  g4_unit(d) {
    const T = [
      () => { const a = R(2, 9); return [`${a} tấn = ${B()} kg`, a * 1000, '1 tấn = 1000 kg']; },
      () => { const a = R(2, 9); return [`${a} tạ = ${B()} kg`, a * 100, '1 tạ = 100 kg']; },
      () => { const a = R(2, 9); return [`${a} yến = ${B()} kg`, a * 10, '1 yến = 10 kg']; },
      () => { const a = R(2, 5); return [`${a} giờ = ${B()} phút`, a * 60, '1 giờ = 60 phút']; },
      () => { const a = R(2, 5), b = R(5, 50); return [`${a} phút ${b} giây = ${B()} giây`, a * 60 + b, '1 phút = 60 giây']; },
      () => { const a = R(2, 9), b = R(1, 9) * 100; return [`${a} tấn ${b} kg = ${B()} kg`, a * 1000 + b, '1 tấn = 1000 kg rồi cộng thêm.']; },
      () => { const a = R(2, 9), b = R(10, 99); return [`${a} m² = ${B()} dm²`, a * 100, '1 m² = 100 dm²']; },
    ];
    if (d === 3 && Math.random() < .4) { const y = R(1001, 2100), c = Math.ceil(y / 100); return Q(`Năm ${y} thuộc thế kỉ thứ mấy?`, '', 'Thế kỉ ' + ROMAN[c], strCh('Thế kỉ ' + ROMAN[c], [ROMAN[c - 1], ROMAN[c + 1] || 'XXII', ROMAN[c - 2]].map(x => 'Thế kỉ ' + x)), 'Từ năm 1901 đến 2000 là thế kỉ XX; từ 2001 đến 2100 là thế kỉ XXI.'); }
    const [big, ans, h] = pick(d === 1 ? T.slice(0, 4) : T)();
    return Q('Đổi đơn vị:', big, fmtN(ans), numCh(ans, 0, [ans * 10, ans / 10 | 0, ans + 100]), h);
  },
  g4_rule(d) {
    const dv = d === 1 ? pick([2, 5]) : d === 2 ? pick([3, 9]) : 10;
    const ok = n => dv === 10 ? n % 10 === 0 : n % dv === 0;
    let ans; do { ans = R(100, 9999); } while (!ok(ans));
    const ds = new Set(); while (ds.size < 3) { const n = R(100, 9999); if (!ok(n)) ds.add(String(n)); }
    const hint = { 2: 'Chữ số tận cùng là 0, 2, 4, 6, 8.', 5: 'Chữ số tận cùng là 0 hoặc 5.', 3: 'Tổng các chữ số chia hết cho 3.', 9: 'Tổng các chữ số chia hết cho 9.', 10: 'Chia hết cho cả 2 và 5 → tận cùng là 0.' }[dv];
    return Q(dv === 10 ? 'Số nào chia hết cho cả 2 và 5?' : `Số nào chia hết cho ${dv}?`, '', ans, shuffle([String(ans), ...ds]), hint);
  },
  g4_word(d) {
    const [n, n2] = two(); const T = [
      () => { const s = R(10, 40), df = R(2, 12); const b = s + df; return [`${n} và ${n2} có tất cả ${s + b} quyển truyện. ${n} có nhiều hơn ${n2} ${df} quyển. Hỏi ${n} có bao nhiêu quyển?`, b, 'Số lớn = (tổng + hiệu) : 2']; },
      () => { const arr = [R(30, 45), R(30, 45), R(30, 45)]; const s = arr.reduce((x, y) => x + y); const avg = Math.round(s / 3); arr[2] += avg * 3 - s; return [`Ba ngày cửa hàng bán được ${arr.join(' kg, ')} kg đường. Trung bình mỗi ngày bán được bao nhiêu ki-lô-gam?`, avg, 'Trung bình cộng = tổng : số ngày']; },
      () => { const w = R(8, 25), l = w + R(5, 20); return [`Một sân trường hình chữ nhật dài ${l} m, rộng ${w} m. Tính diện tích sân trường.`, l * w, 'Diện tích = dài × rộng']; },
      () => { const p = R(12, 48) * 1000, k = R(2, 5); return [`Mỗi quyển vở giá ${fmtN(p)} đồng. Mua ${k} quyển hết bao nhiêu tiền? (đồng)`, p * k, `Lấy giá 1 quyển × ${k}.`]; },
    ];
    const [s, ans, h] = pick(T)();
    return Q(s, '', fmtN(ans), numCh(ans), h);
  },

  /* ---------- LỚP 5 ---------- */
  g5_dec(d) {
    const dp = d === 1 ? 1 : 2; const a = R(10, 999) / Math.pow(10, dp); let b = R(10, 500) / Math.pow(10, dp); if (Math.abs(a - b) < 1e-9) b += 1;
    const t = d === 3 ? R(0, 2) : R(0, 1);
    if (t === 0) return Q('Tính:', `${fmtN(a, dp)} + ${fmtN(b, dp)} = ${B()}`, fmtN(a + b, dp), numCh(a + b, dp, [a + b + 1, a + b + 0.1, a + b - Math.pow(10, -dp)]), 'Đặt tính thẳng dấu phẩy rồi cộng như số tự nhiên.');
    if (t === 1) { const [x, y] = a > b ? [a, b] : [b, a]; return Q('Tính:', `${fmtN(x, dp)} − ${fmtN(y, dp)} = ${B()}`, fmtN(x - y, dp), numCh(x - y, dp, [x - y + 1, x - y + 0.1]), 'Đặt tính thẳng dấu phẩy rồi trừ như số tự nhiên.'); }
    const k = pick([10, 100, 0.1, 0.01]); const ans = a * k, dp2 = k < 1 ? dp + (k === 0.1 ? 1 : 2) : Math.max(0, dp - (k === 10 ? 1 : 2));
    return Q('Tính nhẩm:', `${fmtN(a, dp)} × ${fmtN(k, 2)} = ${B()}`, fmtN(ans, dp2), numCh(ans, dp2, [ans * 10, ans / 10, ans * 100]), k >= 10 ? 'Nhân với 10, 100: dời dấu phẩy sang PHẢI 1, 2 chữ số.' : 'Nhân với 0,1; 0,01: dời dấu phẩy sang TRÁI 1, 2 chữ số.');
  },
  g5_decmul(d) {
    if (d === 1) { const a = R(11, 99) / 10, b = R(2, 9); return Q('Tính:', `${fmtN(a, 1)} × ${b} = ${B()}`, fmtN(a * b, 1), numCh(a * b, 1, [a * b * 10, a * b + 1]), 'Nhân như số tự nhiên, rồi tách 1 chữ số ở phần thập phân.'); }
    if (d === 2) { const a = R(11, 49) / 10, b = R(11, 39) / 10; return Q('Tính:', `${fmtN(a, 1)} × ${fmtN(b, 1)} = ${B()}`, fmtN(a * b, 2), numCh(a * b, 2, [a * b * 10, a * b + 1]), 'Hai thừa số có tổng 2 chữ số thập phân → tích có 2 chữ số thập phân.'); }
    const b = R(2, 9), q = R(11, 199) / 10; return Q('Tính:', `${fmtN(q * b, 1)} : ${b} = ${B()}`, fmtN(q, 1), numCh(q, 1, [q * 10, q + 1, q - 0.1]), 'Chia như số tự nhiên; khi chia đến dấu phẩy thì đánh dấu phẩy vào thương.');
  },
  g5_pct(d) {
    if (d === 1) { const p = pick([10, 25, 50]), b = pick([20, 40, 60, 80, 100, 120, 200]); const ans = b * p / 100; return Q(`Tìm ${p}% của ${b}.`, '', fmtN(ans, 1), numCh(ans, 1, [b - ans, ans * 2, p]), p === 50 ? '50% là một nửa.' : p === 25 ? '25% là một phần tư.' : '10% là chia cho 10.'); }
    if (d === 2) { const p = R(1, 19) * 5, b = R(2, 30) * 20; const ans = b * p / 100; return Q(`Tìm ${p}% của ${b}.`, '', fmtN(ans, 1), numCh(ans, 1, [b * p, ans * 10, b - ans]), `Lấy ${b} × ${p} : 100.`); }
    const b = pick([20, 25, 40, 50, 80, 200]), p = pick([5, 10, 20, 25, 40, 50, 60, 75]); const a = b * p / 100;
    return Q(`${fmtN(a, 1)} là bao nhiêu phần trăm của ${b}?`, '', p + '%', strCh(p + '%', [(p + 5) + '%', (p * 2) + '%', Math.max(1, p - 10) + '%', (100 - p) + '%']), `Lấy ${fmtN(a, 1)} : ${b} rồi nhân 100.`);
  },
  g5_area(d) {
    const t = d === 1 ? 0 : d === 2 ? R(0, 1) : R(0, 2);
    if (t === 0) { const a = R(3, 20) * 2, h = R(3, 15); return Q('Tính diện tích hình tam giác:', `S = ${B()} cm²`, a * h / 2, numCh(a * h / 2, 0, [a * h, a + h]), 'S = đáy × chiều cao : 2', triSVG(a, h, 'cm')); }
    if (t === 1) { const a = R(8, 20), b = R(3, a - 2), h = R(2, 12) * 2; return Q('Tính diện tích hình thang:', `S = ${B()} cm²`, (a + b) * h / 2, numCh((a + b) * h / 2, 0, [(a + b) * h, a * b]), 'S = (đáy lớn + đáy bé) × chiều cao : 2', trapSVG(a, b, h, 'cm')); }
    const r = R(1, 10); const ans = r * r * 3.14; return Q(`Tính diện tích hình tròn bán kính ${r} cm. (π = 3,14)`, `S = ${B()} cm²`, fmtN(ans, 2), numCh(ans, 2, [r * 2 * 3.14, r * 3.14, ans * 2]), 'S = r × r × 3,14');
  },
  g5_speed(d) {
    const v = R(3, 12) * 5, t = R(2, 5);
    const T = d === 1 ? 0 : R(0, 2);
    if (T === 0) return Q(`Một ô tô đi với vận tốc ${v} km/giờ trong ${t} giờ. Tính quãng đường ô tô đi được.`, `s = ${B()} km`, v * t, numCh(v * t, 0, [v + t, v * t + v]), 's = v × t');
    if (T === 1) return Q(`Một người đi xe máy được ${v * t} km trong ${t} giờ. Tính vận tốc.`, `v = ${B()} km/giờ`, v, numCh(v, 0, [v * t * t, v + 5]), 'v = s : t');
    return Q(`Quãng đường dài ${v * t} km, xe đi với vận tốc ${v} km/giờ. Hỏi xe đi hết mấy giờ?`, `t = ${B()} giờ`, t, numCh(t, 0, [v, t + 1]), 't = s : v');
  },
  g5_vol(d) {
    const a = R(2, 12), b = R(2, 10), c = R(2, 9);
    if (d === 1 || Math.random() < .4) { const s = R(2, 10); return Q(`Tính thể tích hình lập phương cạnh ${s} cm.`, `V = ${B()} cm³`, s ** 3, numCh(s ** 3, 0, [s * s, s * 6, s * s * 6]), 'V = cạnh × cạnh × cạnh'); }
    if (d === 3 && Math.random() < .4) { const k = R(2, 9); return Q('Đổi đơn vị:', `${k} dm³ = ${B()} cm³`, fmtN(k * 1000), numCh(k * 1000, 0, [k * 100, k * 10]), '1 dm³ = 1000 cm³'); }
    return Q(`Tính thể tích hình hộp chữ nhật dài ${a} cm, rộng ${b} cm, cao ${c} cm.`, `V = ${B()} cm³`, a * b * c, numCh(a * b * c, 0, [a * b + c, 2 * (a + b) * c]), 'V = dài × rộng × cao');
  },
  g5_frac(d) {
    const t = d === 1 ? R(0, 1) : d === 2 ? R(0, 2) : R(1, 3);
    const d1 = pick([2, 3, 4, 5, 6]), d2 = pick([3, 4, 5, 7, 8].filter(x => x !== d1)), a = R(1, d1 - 1), b = R(1, d2 - 1);
    let big, ans, ds, h;
    if (t === 0) { big = `${a}/${d1} + ${b}/${d2}`; ans = frac(a * d2 + b * d1, d1 * d2); ds = [`${a + b}/${d1 + d2}`, frac(a * b, d1 * d2), frac(a * d2 + b * d1 + 1, d1 * d2)]; h = 'Quy đồng mẫu số rồi cộng tử số.'; }
    else if (t === 1) { const [x, y, p, q] = a / d1 >= b / d2 ? [a, d1, b, d2] : [b, d2, a, d1]; big = `${x}/${y} − ${p}/${q}`; ans = frac(x * q - p * y, y * q); ds = [`${Math.abs(x - p)}/${Math.abs(y - q) || 1}`, frac(x * q + p * y, y * q), frac(Math.max(1, x * q - p * y - 1), y * q)]; h = 'Quy đồng mẫu số rồi trừ tử số.'; }
    else if (t === 2) { big = `${a}/${d1} × ${b}/${d2}`; ans = frac(a * b, d1 * d2); ds = [frac(a * d2, b * d1), `${a + b}/${d1 + d2}`, frac(a * b, d1 + d2)]; h = 'Tử nhân tử, mẫu nhân mẫu.'; }
    else { big = `${a}/${d1} : ${b}/${d2}`; ans = frac(a * d2, d1 * b); ds = [frac(a * b, d1 * d2), frac(d1 * b, a * d2), frac(a + d2, d1 + b)]; h = 'Chia hai phân số: nhân với phân số đảo ngược.'; }
    return Q('Tính (rút gọn kết quả):', `${big} = ${B()}`, ans, strCh(ans, ds.filter(x => x !== ans && !/NaN|\/0/.test(x))), h);
  },
  g5_ratio(d) {
    const m = R(2, 5), n = m + R(1, 4), k = R(2, d === 3 ? 20 : 9);
    if (d === 1) { const a = m * k, b = n * k; return Q(`Tỉ số của ${a} và ${b} là?`, '', frac(a, b), strCh(frac(a, b), [frac(b, a), `${a}/${b + 1}`, frac(a + 1, b)].filter(x => x !== frac(a, b))), 'Tỉ số của a và b là a/b (rút gọn).'); }
    const sm = m * k, bg = n * k;
    if (Math.random() < .5) return Q(`Tổng hai số là ${sm + bg}. Tỉ số của số bé và số lớn là ${m}/${n}. Tìm số bé.`, '', sm, numCh(sm, 0, [bg, k, sm + k]), `Tổng số phần: ${m} + ${n} = ${m + n}. Số bé = tổng : ${m + n} × ${m}.`);
    return Q(`Hiệu hai số là ${bg - sm}. Tỉ số của số bé và số lớn là ${m}/${n}. Tìm số lớn.`, '', bg, numCh(bg, 0, [sm, k, bg + k]), `Hiệu số phần: ${n} − ${m} = ${n - m}. Số lớn = hiệu : ${n - m} × ${n}.`);
  },
  g5_unit(d) {
    const T = [
      () => { const a = R(11, 99) / 10; return [`${fmtN(a, 1)} m = ${B()} cm`, a * 100, 0, '1 m = 100 cm → dời dấu phẩy sang phải 2 chữ số.']; },
      () => { const a = R(1, 9), b = R(1, 9) * 100; return [`${a} kg ${b} g = ${B()} kg`, a + b / 1000, 1, '1 g = 0,001 kg']; },
      () => { const a = pick([1.25, 1.5, 2.5, 0.75, 1.75, 3.5]); return [`${fmtN(a, 2)} giờ = ${B()} phút`, a * 60, 0, '1 giờ = 60 phút. Lấy số giờ × 60.']; },
      () => { const a = R(1250, 9750); return [`${fmtN(a)} m = ${B()} km`, a / 1000, 3, '1000 m = 1 km → dời dấu phẩy sang trái 3 chữ số.']; },
      () => { const a = R(2, 9); return [`${a} ha = ${B()} m²`, a * 10000, 0, '1 ha = 10 000 m²']; },
    ];
    const [big, ans, dp, h] = pick(d === 1 ? T.slice(0, 3) : T)();
    return Q('Đổi đơn vị:', big, fmtN(ans, dp), numCh(ans, dp, [ans * 10, ans / 10]), h);
  },
};

/* Chủ đề theo lớp (GDPT 2018) */
const GRADES = {
  1: { name: 'Lớp 1', topics: [['g1_add', '🍎', 'Phép cộng'], ['g1_sub', '🎈', 'Phép trừ'], ['g1_cmp', '🐊', 'So sánh số'], ['g1_count', '🐞', 'Đếm hình'], ['g1_near', '🚂', 'Số liền trước, liền sau'], ['g1_seq', '🧩', 'Quy luật số'], ['g1_shape', '🔺', 'Nhận biết hình'], ['g1_word', '📖', 'Toán đố']] },
  2: { name: 'Lớp 2', topics: [['g2_add', '➕', 'Cộng có nhớ'], ['g2_sub', '➖', 'Trừ có nhớ'], ['g2_mul', '✖️', 'Bảng nhân 2, 5'], ['g2_div', '➗', 'Bảng chia 2, 5'], ['g2_clock', '⏰', 'Xem đồng hồ'], ['g2_unit', '📏', 'Đo lường'], ['g2_cmp', '🔢', 'Số đến 1000'], ['g2_word', '📖', 'Toán đố']] },
  3: { name: 'Lớp 3', topics: [['g3_mul', '✖️', 'Bảng nhân 2–9'], ['g3_div', '➗', 'Bảng chia 2–9'], ['g3_big', '🧮', 'Nhân, chia số lớn'], ['g3_rem', '🍰', 'Chia có dư'], ['g3_expr', '🧠', 'Biểu thức'], ['g3_geo', '📐', 'Chu vi, diện tích'], ['g3_times', '🔁', 'Gấp, giảm số lần'], ['g3_roman', '🏛️', 'Số La Mã'], ['g3_word', '📖', 'Toán đố 2 bước']] },
  4: { name: 'Lớp 4', topics: [['g4_place', '🏦', 'Hàng và lớp'], ['g4_mul', '✖️', 'Nhân nhiều chữ số'], ['g4_div', '➗', 'Chia nhiều chữ số'], ['g4_avg', '⚖️', 'Trung bình cộng'], ['g4_sumdiff', '🧩', 'Tổng – Hiệu'], ['g4_frac', '🍕', 'Phân số'], ['g4_unit', '⏳', 'Đổi đơn vị'], ['g4_rule', '🔍', 'Dấu hiệu chia hết'], ['g4_word', '📖', 'Toán đố']] },
  5: { name: 'Lớp 5', topics: [['g5_dec', '🔟', 'Số thập phân'], ['g5_decmul', '✖️', 'Nhân, chia thập phân'], ['g5_pct', '💯', 'Tỉ số phần trăm'], ['g5_area', '📐', 'Diện tích hình'], ['g5_speed', '🚗', 'Chuyển động'], ['g5_vol', '📦', 'Thể tích'], ['g5_frac', '🍕', 'Phép tính phân số'], ['g5_ratio', '⚖️', 'Tỉ số'], ['g5_unit', '📏', 'Đổi đơn vị']] },
};
