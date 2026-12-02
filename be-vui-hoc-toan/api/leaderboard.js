/* GET /api/leaderboard -> { rows: [...] }: chỉ những thông tin công khai, không có mật khẩu. */
const { db, TABLE, ADMIN_KEY, api } = require('./_lib');
module.exports = api(['GET'], async (req, res) => {
  const { data, error } = await db().from(TABLE).select('key, name, data').eq('lb_hidden', false).order('updated_at', { ascending: false }).limit(1000);
  if (error) throw error;
  const rows = [];
  for (const r of data || []) {
    const a = r.data || {}, s = a.stats || {};
    if (a.lbShow === false || r.key === ADMIN_KEY) continue; // tài khoản admin không bao giờ lên bảng xếp hạng
    rows.push({ key: r.key, name: r.name, grade: a.grade, correct: s.correct, earned: s.earned, sets: (a.sets || []).length, items: (a.items || []).length,
      week: s.week, weekCorrect: s.weekCorrect, weekEarned: s.weekEarned, outfit: a.outfit });
  }
  res.setHeader('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=30');
  res.json({ rows });
});
