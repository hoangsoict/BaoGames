/* GET /api/account (kèm token) -> { acc }: tải lại tài khoản đã đăng nhập trên máy này.
   PUT /api/account { acc } (kèm Authorization: Bearer <token>) -> lưu tiến độ.
   Chỉ ghi khi bản gửi lên mới hơn bản trên server (theo updatedAt); nếu server mới hơn thì trả bản server về. */
const { db, TABLE, api, readToken, cleanData, toAcc } = require('./_lib');
module.exports = api(['GET', 'PUT', 'POST'], async (req, res, b) => {
  const key = readToken(req); if (!key) return res.status(401).json({ error: 'token' });
  if (req.method === 'GET') {
    const { data: row, error } = await db().from(TABLE).select('*').eq('key', key).maybeSingle();
    if (error) throw error;
    return row ? res.json({ acc: toAcc(row) }) : res.status(404).json({ error: 'notfound' });
  }
  const data = cleanData(b.acc); if (!data || data.key !== key) return res.status(400).json({ error: 'acc' });
  const at = Math.round(+data.updatedAt || 0);
  const { data: rows, error } = await db().from(TABLE).update({ data, updated_at: at }).eq('key', key).lt('updated_at', at).select('key');
  if (error) throw error;
  if (rows && rows.length) return res.json({ ok: true });
  const { data: row, error: e2 } = await db().from(TABLE).select('*').eq('key', key).maybeSingle();
  if (e2) throw e2;
  if (!row) return res.status(404).json({ error: 'notfound' });
  res.json({ ok: true, newer: toAcc(row) });
});
