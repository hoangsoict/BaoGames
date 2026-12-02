/* Dùng chung cho các API trên Vercel. File bắt đầu bằng "_" nên Vercel không coi là một đường dẫn API.
   Khóa SUPABASE_SECRET_KEY chỉ nằm ở server; trình duyệt không bao giờ thấy khóa này. */
const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');

const TABLE = 'bvht_accounts';
let client = null;
function db() {
  if (!client) {
    const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) throw new Error('Thiếu SUPABASE_URL hoặc SUPABASE_SECRET_KEY');
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

// Giống hệt normKey ở src/core/util.js: tên đăng nhập không phân biệt dấu, hoa thường, khoảng trắng.
const normKey = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().replace(/[^a-z0-9]/g, '');
// Giống hashPw ở src/core/store.js (nhánh crypto.subtle).
const hashPw = (salt, pw) => crypto.createHash('sha256').update(salt + '|' + pw).digest('hex');
const newSalt = () => crypto.randomBytes(12).toString('hex');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
// Tài khoản admin: tên đăng nhập "admin", mật khẩu luôn là ADMIN_PIN (đổi biến môi trường là đổi mật khẩu).
// Chưa đặt ADMIN_PIN thì không ai đăng nhập được bằng tên này.
const ADMIN_KEY = 'admin';
const adminPw = pw => { const pin = process.env.ADMIN_PIN; return !!pin && same(String(pw || ''), pin); };

// Phiên đăng nhập: chuỗi ký HMAC, giữ 180 ngày để bé không phải đăng nhập lại liên tục.
const secret = () => process.env.SESSION_SECRET || process.env.SUPABASE_SECRET_KEY || '';
const mac = p => crypto.createHmac('sha256', secret()).update(p).digest('base64url');
function signToken(key) {
  const p = Buffer.from(JSON.stringify({ k: key, e: Date.now() + 180 * 864e5 })).toString('base64url');
  return p + '.' + mac(p);
}
function readToken(req) {
  const h = req.headers.authorization || '', t = h.startsWith('Bearer ') ? h.slice(7) : '';
  const [p, s] = t.split('.'); if (!p || !s || !secret() || !same(s, mac(p))) return null;
  try { const o = JSON.parse(Buffer.from(p, 'base64url').toString()); return o.e > Date.now() ? o.k : null; } catch (e) { return null; }
}

// Dữ liệu tài khoản gửi lên: bỏ salt/hash/locked (server tự giữ), giới hạn kích thước.
function cleanData(acc) {
  if (!acc || typeof acc !== 'object' || Array.isArray(acc)) return null;
  const d = Object.assign({}, acc); delete d.salt; delete d.hash; delete d.locked;
  return JSON.stringify(d).length > 200000 ? null : d;
}
const toAcc = row => Object.assign({}, row.data, { key: row.key, name: row.name, salt: row.salt, hash: row.hash, locked: !!row.locked });

// Xu chủ game tặng (cột bonus_coins) được cộng vào dữ liệu tài khoản khi bé đăng nhập hoặc lưu tiến độ.
const applyBonus = (data, n) => { const d = Object.assign({}, data), s = Object.assign({}, d.stats); d.coins = (+d.coins || 0) + n; s.earned = (+s.earned || 0) + n; d.stats = s; return d; };
async function claimBonus(row) { // trả { row, bonus }; row đã gồm xu tặng và bonus_coins = 0
  const n = Math.max(0, Math.floor(+row.bonus_coins || 0)); if (!n) return { row, bonus: 0 };
  const data = applyBonus(row.data, n);
  const { data: ok, error } = await db().from(TABLE).update({ data, bonus_coins: 0 }).eq('key', row.key).eq('bonus_coins', row.bonus_coins).select('key');
  if (error) throw error;
  return ok && ok.length ? { row: Object.assign({}, row, { data, bonus_coins: 0 }), bonus: n } : { row, bonus: 0 }; // request khác đã nhận rồi
}

function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}
// Bọc handler: kiểm tra phương thức, bắt lỗi, không cache.
const api = (methods, fn) => async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!methods.includes(req.method)) return res.status(405).json({ error: 'method' });
  try { await fn(req, res, body(req)); }
  catch (e) { console.error(e); res.status(500).json({ error: 'server' }); }
};

module.exports = { TABLE, ADMIN_KEY, adminPw, applyBonus, claimBonus, db, normKey, hashPw, newSalt, same, signToken, readToken, cleanData, toAcc, api };
