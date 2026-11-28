/* ---------- LỚP 2 ---------- */
Object.assign(GEN, {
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
});

GRADES[2] = { name: 'Lớp 2', topics: [['g2_add', '➕', 'Cộng có nhớ'], ['g2_sub', '➖', 'Trừ có nhớ'], ['g2_mul', '✖️', 'Bảng nhân 2, 5'], ['g2_div', '➗', 'Bảng chia 2, 5'], ['g2_clock', '⏰', 'Xem đồng hồ'], ['g2_unit', '📏', 'Đo lường'], ['g2_cmp', '🔢', 'Số đến 1000'], ['g2_word', '📖', 'Toán đố']] };
