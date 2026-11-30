/* GET /api/ping: trang dùng để biết đang chạy trên Vercel và Supabase đã sẵn sàng.
   Khi lỗi, trả lý do (không có khóa) để dễ chẩn đoán khi deploy. */
const { db, TABLE, api } = require('./_lib');
module.exports = api(['GET'], async (req, res) => {
  const missing = ['SUPABASE_URL', 'SUPABASE_SECRET_KEY'].filter(k => !process.env[k]);
  if (missing.length) return res.status(503).json({ ok: false, reason: 'missing_env', missing });
  const url = process.env.SUPABASE_URL;
  const { error } = await db().from(TABLE).select('key', { count: 'exact', head: true });
  if (error) {
    console.error(error);
    return res.status(503).json({ ok: false, reason: 'supabase', code: error.code || null, message: String(error.message || error.hint || error.details || '').slice(0, 300),
      urlLooksRight: /^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url), keyKind: /^sb_secret_/.test(process.env.SUPABASE_SECRET_KEY) ? 'sb_secret' : /^sb_publishable_/.test(process.env.SUPABASE_SECRET_KEY) ? 'sb_publishable (SAI)' : 'jwt/legacy' });
  }
  res.json({ ok: true });
});
