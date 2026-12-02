/* POST /api/register { name, pw, acc } -> { acc, token }. Tên đăng nhập là duy nhất trên toàn game.
   Tên "admin" chỉ tạo được khi mật khẩu đúng ADMIN_PIN. */
const { db, TABLE, ADMIN_KEY, adminPw, api, normKey, hashPw, newSalt, cleanData, signToken, toAcc } = require('./_lib');
module.exports = api(['POST'], async (req, res, b) => {
  const name = String(b.name || '').trim().replace(/\s+/g, ' '), key = normKey(name), pw = String(b.pw || '');
  if (name.length < 2 || name.length > 16 || key.length < 2) return res.status(400).json({ error: 'name' });
  if (pw.length < 4 || pw.length > 64) return res.status(400).json({ error: 'pw' });
  if (key === ADMIN_KEY && !adminPw(pw)) return res.status(403).json({ error: 'reserved' }); // chỉ chủ game (biết ADMIN_PIN) tạo được tài khoản admin
  const data = cleanData(b.acc); if (!data) return res.status(400).json({ error: 'acc' });
  const salt = newSalt();
  const row = { key, name, salt, hash: hashPw(salt, pw), data: Object.assign(data, { key, name }), updated_at: Math.round(+data.updatedAt || Date.now()) };
  const { error } = await db().from(TABLE).insert(row);
  if (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'taken' });
    throw error;
  }
  res.json({ acc: toAcc(row), token: signToken(key) });
});
