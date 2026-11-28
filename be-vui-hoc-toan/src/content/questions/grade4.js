/* ---------- LỚP 4 ---------- */
Object.assign(GEN, {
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
});

GRADES[4] = { name: 'Lớp 4', topics: [['g4_place', '🏦', 'Hàng và lớp'], ['g4_mul', '✖️', 'Nhân nhiều chữ số'], ['g4_div', '➗', 'Chia nhiều chữ số'], ['g4_avg', '⚖️', 'Trung bình cộng'], ['g4_sumdiff', '🧩', 'Tổng – Hiệu'], ['g4_frac', '🍕', 'Phân số'], ['g4_unit', '⏳', 'Đổi đơn vị'], ['g4_rule', '🔍', 'Dấu hiệu chia hết'], ['g4_word', '📖', 'Toán đố']] };
