/* ---------- Thống kê & xu ---------- */
const weekKey = () => { const d = new Date(), day = (d.getDay() + 6) % 7, m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day); return `${m.getFullYear()}-${m.getMonth() + 1}-${m.getDate()}`; };
function ensureStats(a) {
  const s = a.stats = a.stats || {};
  for (const k of ['correct', 'rounds', 'perfect', 'boxes']) s[k] = s[k] || 0;
  if (s.earned == null) s.earned = Math.max(a.coins || 0, s.correct * 10);
  const wk = weekKey(); if (s.week !== wk) { s.week = wk; s.weekCorrect = 0; s.weekEarned = 0; }
  if (a.lbShow == null) a.lbShow = true;
  // Mảnh bộ mặc được ngay: tài khoản cũ đang giữ mảnh lẻ thì đưa vào tủ đồ
  a.items = a.items || []; a.frags = a.frags || {}; a.sets = a.sets || []; a.fxSeen = a.fxSeen || [];
  a.pets = a.pets || {}; a.pets.owned = a.pets.owned || {}; a.pets.candy = a.pets.candy || 0; if (!a.pets.owned[a.pets.active]) a.pets.active = null;
  a.adv = a.adv || {};
  for (const sid in a.frags) (a.frags[sid] || []).forEach(id => { if (IT[id] && !a.items.includes(id)) a.items.push(id); });
  if (a.admin != null) { if (a.admin) a.coins = a.coinsSaved || 0; delete a.admin; delete a.coinsSaved; } // cờ admin kiểu cũ (bật trong Cài đặt): trả lại xu thật
  if (isAdminAcc(a)) { // tài khoản admin: xu vô hạn, ẩn khỏi bảng xếp hạng, mở khóa mọi món đồ, bộ sưu tập và thú cưng
    a.coins = INF_COINS; a.lbShow = false;
    const have = new Set(a.items); for (const id in IT) if (!have.has(id)) a.items.push(id);
    for (const s of SETS) { a.frags[s.id] = s.items.map(i => i[0]); if (!a.sets.includes(s.id)) a.sets.push(s.id); }
    for (const p of PETS) if (!a.pets.owned[p.id]) a.pets.owned[p.id] = { exp: 0 };
  }
  a.grade = Math.min(5, Math.max(1, +a.grade || 1));
  if (!(a.playGrade >= a.grade && a.playGrade <= 5)) a.playGrade = a.grade; // lớp đang luyện, không thấp hơn lớp của tài khoản
  return a;
}
function addCoins(n) { ensureStats(me); me.coins += n; me.stats.earned += n; me.stats.weekEarned += n; }

/* ---------- Trạng thái ---------- */
let me = null; // tài khoản đang đăng nhập
let game = null;
const save = () => { if (me && !me.locked) { if (isAdminAcc(me)) { me.coins = INF_COINS; me.lbShow = false; } Store.save(me); } };
// Tài khoản bị chủ game khóa: vẫn đăng nhập và xem được, nhưng không chơi, mua, đổi đồ (máy chủ cũng từ chối lưu)
function lockedGuard() {
  if (!me || !me.locked) return false;
  toast('🔒 Tài khoản của bé đang bị khóa nên chưa chơi được. Bé nhờ người lớn hỏi chủ game nhé.'); sBad(); return true;
}
function giveBonus(n) { // chủ game vừa tặng xu
  ensureStats(me); me.coins += n; me.stats.earned += n; renderHeader(); sGood(); confetti(60); toast(`🎁 Chủ game tặng bé +${n} 🪙`); save();
}
const coinText = a => isAdminAcc(a) ? '∞' : a.coins;
// Chủ game = đang đăng nhập tài khoản tên "admin".
// Bản Vercel: máy chủ chỉ cho đăng nhập tên này bằng ADMIN_PIN. Bản claude.ai: ai cũng tạo được tên "admin" trong kho riêng, nên phải là chủ artifact.
const ADMIN_KEY = 'admin';
const isAdminAcc = a => !!a && a.key === ADMIN_KEY && (Store.mode === 'server' || (typeof LB !== 'undefined' && LB.isOwner));
const isAdmin = () => isAdminAcc(me);
const lvlOf = a => levelInfo(a.stats.correct).lv;

function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  document.body.classList.toggle('authed', !!me);
  scrollTo({ top: 0, behavior: 'smooth' });
}
function renderHeader() {
  if (!me) return;
  $('hdrFace').innerHTML = avatarSVG(me.outfit, 'face');
  $('hdrName').textContent = me.name;
  const L = levelInfo(me.stats.correct);
  $('hdrLvl').innerHTML = `Cấp ${L.lv}<i class="xpbar" title="${L.need ? `${L.cur}/${L.need} kinh nghiệm` : 'Cấp tối đa!'}"><b style="width:${L.need ? L.cur / L.need * 100 : 100}%"></b></i>`;
  $('coins').textContent = coinText(me); $('adminPill').hidden = !isAdmin();
  $('soundBtn').textContent = soundOn ? '🔊' : '🔇';
}
function renderStorageNote() {
  const el = $('storeNote'); if (!el) return;
  el.textContent = Store.mode === 'cloud' ? '☁️ Tiến độ được lưu vào kho riêng của bạn, mở trên máy khác vẫn còn.'
    : Store.mode === 'server' ? '☁️ Tiến độ được lưu trên máy chủ của game. Sang máy khác chỉ cần đăng nhập đúng tên và mật khẩu.'
    : Store.mode === 'connecting' ? '⏳ Đang kết nối kho dữ liệu...'
    : '🔌 Chưa kết nối được kho dữ liệu nên chưa vào chơi được (game chỉ lưu tiến độ trên máy chủ). Kiểm tra mạng rồi tải lại trang nhé.';
  el.classList.toggle('warn', Store.mode === 'off');
  document.querySelectorAll('#loginBox button[type=submit], #regBox button[type=submit]').forEach(b => { b.disabled = !Store.ready(); });
}
