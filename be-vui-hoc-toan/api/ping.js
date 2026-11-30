/* GET /api/ping: trang dùng để biết đang chạy trên Vercel và Supabase đã sẵn sàng. */
const { db, TABLE, api } = require('./_lib');
module.exports = api(['GET'], async (req, res) => {
  const { error } = await db().from(TABLE).select('key', { count: 'exact', head: true });
  if (error) { console.error(error); return res.status(503).json({ ok: false }); }
  res.json({ ok: true });
});
