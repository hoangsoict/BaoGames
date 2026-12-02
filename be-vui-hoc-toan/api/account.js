/* GET /api/account (kèm token) -> { acc, bonus }: tải lại tài khoản đã đăng nhập trên máy này.
   PUT /api/account { acc } (kèm Authorization: Bearer <token>) -> lưu tiến độ.
   Chỉ ghi khi bản gửi lên mới hơn bản trên server (theo updatedAt); nếu server mới hơn thì trả bản server về.
   Tài khoản bị khóa: 423, không lưu. Tài khoản đã bị xóa: 404. Có xu được tặng: cộng vào bản lưu và trả { bonus }. */
const { db, TABLE, api, readToken, cleanData, toAcc, applyBonus, claimBonus } = require('./_lib');
module.exports = api(['GET', 'PUT', 'POST'], async (req, res, b) => {
  const key = readToken(req); if (!key) return res.status(401).json({ error: 'token' });
  if (req.method === 'GET') {
    const { data: row, error } = await db().from(TABLE).select('*').eq('key', key).maybeSingle();
    if (error) throw error;
    if (!row) return res.status(404).json({ error: 'notfound' });
    const c = await claimBonus(row);
    return res.json({ acc: toAcc(c.row), bonus: c.bonus });
  }
  const data = cleanData(b.acc); if (!data || data.key !== key) return res.status(400).json({ error: 'acc' });
  const at = Math.round(+data.updatedAt || 0);
  for (let i = 0; i < 3; i++) {
    const { data: cur, error } = await db().from(TABLE).select('*').eq('key', key).maybeSingle();
    if (error) throw error;
    if (!cur) return res.status(404).json({ error: 'notfound' });
    if (cur.locked) return res.status(423).json({ error: 'locked' });
    if ((+cur.updated_at || 0) >= at) { const c = await claimBonus(cur); return res.json({ ok: true, newer: toAcc(c.row), bonus: c.bonus }); }
    const n = Math.max(0, Math.floor(+cur.bonus_coins || 0)), patch = { data: n ? applyBonus(data, n) : data, updated_at: at };
    if (n) patch.bonus_coins = 0;
    let q = db().from(TABLE).update(patch).eq('key', key).lt('updated_at', at);
    if ('bonus_coins' in cur) q = q.eq('bonus_coins', cur.bonus_coins); // có người vừa tặng thêm xu thì đọc lại
    const { data: rows, error: e2 } = await q.select('key');
    if (e2) throw e2;
    if (rows && rows.length) return res.json({ ok: true, bonus: n });
  }
  res.status(409).json({ error: 'busy' });
});
