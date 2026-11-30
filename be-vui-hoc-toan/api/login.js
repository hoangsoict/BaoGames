/* POST /api/login { name, pw } -> { acc, token }. */
const { db, TABLE, api, normKey, hashPw, same, signToken, toAcc } = require('./_lib');
module.exports = api(['POST'], async (req, res, b) => {
  const key = normKey(b.name), pw = String(b.pw || '');
  if (!key || !pw) return res.status(400).json({ error: 'input' });
  const { data: row, error } = await db().from(TABLE).select('*').eq('key', key).maybeSingle();
  if (error) throw error;
  if (!row) return res.status(404).json({ error: 'notfound' });
  if (!same(hashPw(row.salt, pw), row.hash)) return res.status(401).json({ error: 'pw' });
  res.json({ acc: toAcc(row), token: signToken(key) });
});
