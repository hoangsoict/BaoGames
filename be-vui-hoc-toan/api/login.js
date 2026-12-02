/* POST /api/login { name, pw } -> { acc, token, bonus }. Tài khoản "admin" so mật khẩu với ADMIN_PIN thay vì hash đã lưu.
   Tài khoản bị khóa vẫn đăng nhập được (acc.locked = true). */
const { db, TABLE, ADMIN_KEY, adminPw, api, normKey, hashPw, same, signToken, toAcc, claimBonus } = require('./_lib');
module.exports = api(['POST'], async (req, res, b) => {
  const key = normKey(b.name), pw = String(b.pw || '');
  if (!key || !pw) return res.status(400).json({ error: 'input' });
  const { data: row, error } = await db().from(TABLE).select('*').eq('key', key).maybeSingle();
  if (error) throw error;
  if (!row) return res.status(404).json({ error: 'notfound' });
  const ok = key === ADMIN_KEY ? adminPw(pw) : same(hashPw(row.salt, pw), row.hash);
  if (!ok) return res.status(401).json({ error: 'pw' });
  const c = await claimBonus(row);
  res.json({ acc: toAcc(c.row), token: signToken(key), bonus: c.bonus });
});
