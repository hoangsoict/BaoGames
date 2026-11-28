/* ---------- LỚP 5 ---------- */
Object.assign(GEN, {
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
});

GRADES[5] = { name: 'Lớp 5', topics: [['g5_dec', '🔟', 'Số thập phân'], ['g5_decmul', '✖️', 'Nhân, chia thập phân'], ['g5_pct', '💯', 'Tỉ số phần trăm'], ['g5_area', '📐', 'Diện tích hình'], ['g5_speed', '🚗', 'Chuyển động'], ['g5_vol', '📦', 'Thể tích'], ['g5_frac', '🍕', 'Phép tính phân số'], ['g5_ratio', '⚖️', 'Tỉ số'], ['g5_unit', '📏', 'Đổi đơn vị']] };
