/* ---------- LỚP 1 ---------- */
Object.assign(GEN, {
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
});

GRADES[1] = { name: 'Lớp 1', topics: [['g1_add', '🍎', 'Phép cộng'], ['g1_sub', '🎈', 'Phép trừ'], ['g1_cmp', '🐊', 'So sánh số'], ['g1_count', '🐞', 'Đếm hình'], ['g1_near', '🚂', 'Số liền trước, liền sau'], ['g1_seq', '🧩', 'Quy luật số'], ['g1_shape', '🔺', 'Nhận biết hình'], ['g1_word', '📖', 'Toán đố']] };
