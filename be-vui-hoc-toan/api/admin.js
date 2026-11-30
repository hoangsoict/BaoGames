/* POST /api/admin { pin, action: 'check' | 'hide', key } : chủ game gỡ một bạn khỏi bảng xếp hạng.
   Mã PIN đặt ở biến môi trường ADMIN_PIN trên Vercel. */
const { db, TABLE, api, same } = require('./_lib');
module.exports = api(['POST'], async (req, res, b) => {
  const pin = process.env.ADMIN_PIN;
  if (!pin || !same(String(b.pin || ''), pin)) return res.status(403).json({ error: 'pin' });
  if (b.action === 'check') return res.json({ ok: true });
  if (b.action === 'hide' && b.key) {
    const { error } = await db().from(TABLE).update({ lb_hidden: true }).eq('key', String(b.key));
    if (error) throw error;
    return res.json({ ok: true });
  }
  res.status(400).json({ error: 'action' });
});
