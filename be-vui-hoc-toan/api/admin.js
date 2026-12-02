/* POST /api/admin (kèm token của tài khoản "admin"): quản lý tài khoản.
   { action: 'list' }                      -> { rows }: mọi tài khoản (kể cả đang ẩn khỏi bảng xếp hạng)
   { action: 'hide', key }                 -> gỡ khỏi bảng xếp hạng
   { action: 'lock', key, locked: bool }   -> khóa / mở khóa (khóa: vẫn đăng nhập và xem được, nhưng không chơi, không lưu)
   { action: 'delete', key }               -> xóa hẳn tài khoản
   { action: 'grant', key, amount }        -> tặng xu (cộng khi bé đăng nhập hoặc lưu lần kế tiếp)
   Tài khoản "admin" không bị khóa/xóa/tặng xu được. */
const { db, TABLE, ADMIN_KEY, api, readToken } = require('./_lib');
module.exports = api(['POST'], async (req, res, b) => {
  if (readToken(req) !== ADMIN_KEY) return res.status(403).json({ error: 'admin' });
  const act = b.action, key = String(b.key || '');
  if (act === 'list') {
    const { data, error } = await db().from(TABLE).select('*').order('updated_at', { ascending: false }).limit(1000);
    if (error) throw error;
    const rows = (data || []).map(r => { const a = r.data || {}, s = a.stats || {};
      return { key: r.key, name: r.name, grade: a.grade || 1, coins: +a.coins || 0, correct: +s.correct || 0, earned: +s.earned || 0, items: (a.items || []).length,
        locked: !!r.locked, hidden: !!r.lb_hidden, pending: +r.bonus_coins || 0, updatedAt: +r.updated_at || 0, admin: r.key === ADMIN_KEY }; });
    return res.json({ rows });
  }
  if (!key) return res.status(400).json({ error: 'key' });
  if (act === 'hide') {
    const { error } = await db().from(TABLE).update({ lb_hidden: true }).eq('key', key);
    if (error) throw error;
    return res.json({ ok: true });
  }
  if (key === ADMIN_KEY) return res.status(400).json({ error: 'self' });
  if (act === 'lock') {
    const { data, error } = await db().from(TABLE).update({ locked: !!b.locked }).eq('key', key).select('key');
    if (error) throw error;
    return data && data.length ? res.json({ ok: true }) : res.status(404).json({ error: 'notfound' });
  }
  if (act === 'delete') {
    const { data, error } = await db().from(TABLE).delete().eq('key', key).select('key');
    if (error) throw error;
    return data && data.length ? res.json({ ok: true }) : res.status(404).json({ error: 'notfound' });
  }
  if (act === 'grant') {
    const n = Math.floor(+b.amount);
    if (!(n >= 1 && n <= 1000000)) return res.status(400).json({ error: 'amount' });
    for (let i = 0; i < 3; i++) {
      const { data: cur, error } = await db().from(TABLE).select('*').eq('key', key).maybeSingle();
      if (error) throw error;
      if (!cur) return res.status(404).json({ error: 'notfound' });
      const old = Math.max(0, Math.floor(+cur.bonus_coins || 0));
      const { data, error: e2 } = await db().from(TABLE).update({ bonus_coins: old + n }).eq('key', key).eq('bonus_coins', old).select('key');
      if (e2) throw e2;
      if (data && data.length) return res.json({ ok: true, pending: old + n });
    }
    return res.status(409).json({ error: 'busy' });
  }
  res.status(400).json({ error: 'action' });
});
