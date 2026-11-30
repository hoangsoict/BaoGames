/* ---------- Thống kê & xu ---------- */
const weekKey = () => { const d = new Date(), day = (d.getDay() + 6) % 7, m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day); return `${m.getFullYear()}-${m.getMonth() + 1}-${m.getDate()}`; };
function ensureStats(a) {
  const s = a.stats = a.stats || {};
  for (const k of ['correct', 'rounds', 'perfect', 'boxes']) s[k] = s[k] || 0;
  if (s.earned == null) s.earned = Math.max(a.coins || 0, s.correct * 10);
  const wk = weekKey(); if (s.week !== wk) { s.week = wk; s.weekCorrect = 0; s.weekEarned = 0; }
  if (a.lbShow == null) a.lbShow = true;
  return a;
}
function addCoins(n) { ensureStats(me); me.coins += n; me.stats.earned += n; me.stats.weekEarned += n; }

/* ---------- Trạng thái ---------- */
let me = null; // tài khoản đang đăng nhập
let game = null;
const save = () => { if (me) Store.save(me); };
const lvlOf = a => 1 + Math.floor((a.stats.correct || 0) / 30);

function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  document.body.classList.toggle('authed', !!me);
  scrollTo({ top: 0, behavior: 'smooth' });
}
function renderHeader() {
  if (!me) return;
  $('hdrFace').innerHTML = avatarSVG(me.outfit, 'face');
  $('hdrName').textContent = me.name;
  $('hdrLvl').textContent = 'Cấp ' + lvlOf(me);
  $('coins').textContent = me.coins;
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
