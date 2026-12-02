/* Thử các API quản lý tài khoản với cơ sở dữ liệu giả trong bộ nhớ (không cần Supabase). */
process.env.ADMIN_PIN = 'pin1234'; process.env.SESSION_SECRET = 'test';
process.env.SUPABASE_URL = 'http://stub'; process.env.SUPABASE_SECRET_KEY = 'stub';
const rows = {};
function from() {
  const f = []; let op = 'select', patch, sel = false, one = false;
  const hit = () => Object.values(rows).filter(r => f.every(([t, k, v]) => t === 'eq' ? r[k] === v : t === 'lt' ? r[k] < v : true));
  const run = () => {
    let out = hit();
    if (op === 'update') { out.forEach(r => Object.assign(r, patch)); }
    if (op === 'delete') { out.forEach(r => delete rows[r.key]); }
    out = out.map(r => JSON.parse(JSON.stringify(r)));
    return { data: one ? (out[0] || null) : out, error: null };
  };
  const o = {
    select() { sel = true; return o; }, eq(k, v) { f.push(['eq', k, v]); return o; }, lt(k, v) { f.push(['lt', k, v]); return o; },
    order() { return o; }, limit() { return o; }, maybeSingle() { one = true; return Promise.resolve(run()); },
    update(p) { op = 'update'; patch = p; return o; }, delete() { op = 'delete'; return o; },
    insert(r) { if (rows[r.key]) return Promise.resolve({ error: { code: '23505' } }); rows[r.key] = Object.assign({ locked: false, bonus_coins: 0, lb_hidden: false }, r); return Promise.resolve({ error: null }); },
    then(res, rej) { return Promise.resolve(run()).then(res, rej); },
  };
  return o;
}
const Module = require('module'), load = Module._load; // thay thư viện Supabase bằng bản giả
Module._load = function (req, ...a) { return req === '@supabase/supabase-js' ? { createClient: () => ({ from }) } : load.call(this, req, ...a); };
const call = async (file, method, body, tok) => {
  let st = 200, j; const res = { setHeader() { }, status(s) { st = s; return res; }, json(x) { j = x; } };
  await require('../api/' + file)({ method, body, headers: { authorization: tok ? 'Bearer ' + tok : '' } }, res); return [st, j];
};
const errs = []; const ok = (c, m) => { if (!c) errs.push(m); };
(async () => {
  const acc = n => ({ grade: 2, coins: 50, stats: { correct: 3, earned: 50 }, updatedAt: n });
  const [, bé] = await call('register', 'POST', { name: 'Bé Na', pw: '1111', acc: acc(100) });
  const [, ad] = await call('register', 'POST', { name: 'admin', pw: 'pin1234', acc: acc(100) });
  const put = (t, n, extra) => call('account', 'PUT', { acc: Object.assign({ key: 'bena', name: 'Bé Na' }, acc(n), extra) }, t);
  ok((await put(bé.token, 200))[0] === 200, 'lưu bình thường');
  ok((await put(bé.token, 250, { locked: false }))[0] === 200 && !rows.bena.data.locked, 'client không tự ghi cờ locked');
  // chỉ admin mới dùng được API quản lý
  ok((await call('admin', 'POST', { action: 'list' }, bé.token))[0] === 403, 'bé gọi admin phải bị chặn');
  ok((await call('admin', 'POST', { action: 'list' }))[0] === 403, 'không token phải bị chặn');
  const list = (await call('admin', 'POST', { action: 'list' }, ad.token))[1].rows;
  ok(list.length === 2 && list.find(r => r.key === 'admin').admin, 'danh sách tài khoản');
  // khóa
  ok((await call('admin', 'POST', { action: 'lock', key: 'bena', locked: true }, ad.token))[0] === 200, 'khóa');
  ok((await call('login', 'POST', { name: 'Bé Na', pw: '1111' }))[1].acc.locked === true, 'đăng nhập được, acc.locked');
  ok((await call('account', 'GET', null, bé.token))[1].acc.locked === true, 'GET account thấy locked');
  ok((await put(bé.token, 300))[0] === 423, 'tài khoản khóa không lưu được');
  ok((await call('admin', 'POST', { action: 'lock', key: 'bena', locked: false }, ad.token))[0] === 200 && (await put(bé.token, 300))[0] === 200, 'mở khóa rồi lưu được');
  // admin không bị khóa / xóa / tặng xu
  for (const a of ['lock', 'delete', 'grant']) ok((await call('admin', 'POST', { action: a, key: 'admin', amount: 5, locked: true }, ad.token))[0] === 400, 'admin không ' + a);
  // tặng xu: đến khi đang chơi (PUT) và khi đăng nhập
  ok((await call('admin', 'POST', { action: 'grant', key: 'bena', amount: 0 }, ad.token))[0] === 400, 'số xu phải >= 1');
  await call('admin', 'POST', { action: 'grant', key: 'bena', amount: 100 }, ad.token);
  await call('admin', 'POST', { action: 'grant', key: 'bena', amount: 20 }, ad.token);
  const p = await put(bé.token, 400);
  ok(p[1].bonus === 120 && rows.bena.data.coins === 170 && rows.bena.data.stats.earned === 170 && rows.bena.bonus_coins === 0, 'cộng xu khi lưu: ' + JSON.stringify([p[1], rows.bena.data.coins]));
  await call('admin', 'POST', { action: 'grant', key: 'bena', amount: 30 }, ad.token);
  const l = (await call('login', 'POST', { name: 'Bé Na', pw: '1111' }))[1];
  ok(l.bonus === 30 && l.acc.coins === 200 && rows.bena.bonus_coins === 0, 'cộng xu khi đăng nhập: ' + l.acc.coins);
  // xóa
  ok((await call('admin', 'POST', { action: 'delete', key: 'bena' }, ad.token))[0] === 200 && !rows.bena, 'xóa tài khoản');
  ok((await put(bé.token, 500))[0] === 404, 'tài khoản đã xóa: 404');
  ok((await call('login', 'POST', { name: 'Bé Na', pw: '1111' }))[0] === 404, 'đăng nhập tài khoản đã xóa');
  ok((await call('admin', 'POST', { action: 'delete', key: 'bena' }, ad.token))[0] === 404, 'xóa lần 2: 404');
  errs.forEach(e => console.log('✗', e)); console.log(errs.length ? '' : 'admin api: ok'); process.exit(errs.length ? 1 : 0);
})();
