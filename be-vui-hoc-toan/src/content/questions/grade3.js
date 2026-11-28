/* ---------- LỚP 3 ---------- */
Object.assign(GEN, {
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
});

GRADES[3] = { name: 'Lớp 3', topics: [['g3_mul', '✖️', 'Bảng nhân 2–9'], ['g3_div', '➗', 'Bảng chia 2–9'], ['g3_big', '🧮', 'Nhân, chia số lớn'], ['g3_rem', '🍰', 'Chia có dư'], ['g3_expr', '🧠', 'Biểu thức'], ['g3_geo', '📐', 'Chu vi, diện tích'], ['g3_times', '🔁', 'Gấp, giảm số lần'], ['g3_roman', '🏛️', 'Số La Mã'], ['g3_word', '📖', 'Toán đố 2 bước']] };
