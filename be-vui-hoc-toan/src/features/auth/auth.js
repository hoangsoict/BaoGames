/* ---------- Đăng nhập / Đăng ký ---------- */
let regGrade = 1, regChar = 'ch_girl';
function renderAuth() {
  const list = Store.list();
  $('accList').innerHTML = list.length ? list.map(a => `<button class="acc" data-k="${esc(a.key)}"><span class="face">${avatarSVG(a.outfit, 'face')}</span><b>${esc(a.name)}</b><small>Lớp ${a.grade}</small></button>`).join('') : (Store.ready() ? '<p class="muted">Chưa có ai đăng nhập trên máy này. Bé đăng nhập hoặc bấm "Tạo tài khoản" nhé!</p>' : '');
  $('accList').querySelectorAll('.acc').forEach(b => b.onclick = () => { const a = Store.cache[b.dataset.k]; $('lgName').value = a.name; $('lgPw').focus(); sClick(); });
  $('regGrades').innerHTML = [1, 2, 3, 4, 5].map(g => `<button data-g="${g}" class="${g === regGrade ? 'on' : ''}">Lớp ${g}</button>`).join('');
  $('regGrades').querySelectorAll('button').forEach(b => b.onclick = () => { regGrade = +b.dataset.g; renderAuth(); sClick(); });
  const starters = [['ch_girl', { char: 'ch_girl', hair: 'hr_long', top: 'tp_tee_r', bottom: 'bt_skirt', shoes: 'sh_white', bg: 'bg_class', blush: 'mk_blush_p' }], ['ch_boy', { char: 'ch_boy', hair: 'hr_short', top: 'tp_tee_b', bottom: 'bt_short', shoes: 'sh_white', bg: 'bg_class' }]];
  $('regChars').innerHTML = starters.map(([id, o]) => `<button data-c="${id}" class="${id === regChar ? 'on' : ''}">${avatarSVG(o)}<b>${IT[id].name}</b></button>`).join('');
  $('regChars').querySelectorAll('button').forEach(b => b.onclick = () => { regChar = b.dataset.c; renderAuth(); sClick(); });
  renderStorageNote();
}
function authTab(t) {
  $('tabLogin').classList.toggle('on', t === 'login'); $('tabReg').classList.toggle('on', t === 'reg');
  $('loginBox').hidden = t !== 'login'; $('regBox').hidden = t !== 'reg'; $('authMsg').textContent = '';
}
const notReady = () => { $('authMsg').textContent = Store.mode === 'connecting' ? 'Đang kết nối kho dữ liệu, bé đợi một chút nhé.' : 'Chưa kết nối được kho dữ liệu. Kiểm tra mạng rồi tải lại trang nhé.'; sBad(); };
async function doRegister(e) {
  e.preventDefault();
  if (!Store.ready()) return notReady();
  const name = $('rgName').value.trim().replace(/\s+/g, ' '), pw = $('rgPw').value, pw2 = $('rgPw2').value, key = normKey(name);
  const msg = m => { $('authMsg').textContent = m; sBad(); };
  if (name.length < 2 || key.length < 2) return msg('Tên cần ít nhất 2 chữ cái nhé.');
  if (name.length > 16) return msg('Tên dài tối đa 16 kí tự thôi.');
  if (Store.cache[key]) return msg('Tên này đã có người dùng. Bé chọn tên khác nha!');
  if (pw.length < 4) return msg('Mật khẩu cần ít nhất 4 kí tự.');
  if (pw !== pw2) return msg('Hai mật khẩu chưa giống nhau.');
  const salt = newSalt(), hash = await hashPw(salt, pw);
  const girl = regChar === 'ch_girl';
  let acc = {
    key, name, salt, hash, grade: regGrade, level: 1, coins: WELCOME, items: STARTER.slice(), frags: {}, sets: [],
    outfit: girl ? { char: 'ch_girl', hair: 'hr_long', top: 'tp_tee_r', bottom: 'bt_skirt', shoes: 'sh_white', bg: 'bg_class', blush: 'mk_blush_p' } : { char: 'ch_boy', hair: 'hr_short', top: 'tp_tee_b', bottom: 'bt_short', shoes: 'sh_white', bg: 'bg_class' },
    stats: { correct: 0, rounds: 0, perfect: 0, boxes: 0, earned: 0 }, lbShow: true, lastDaily: todayStr(), createdAt: Date.now(),
  };
  ensureStats(acc); acc.updatedAt = Date.now();
  if (Store.mode === 'server') {
    const r = await Cloud.register(name, pw, acc);
    if (r.status === 409) return msg('Tên này đã có bạn khác dùng rồi. Bé chọn tên khác nha!');
    if (r.status === 403) return msg('Tên này dành cho chủ game. Bé chọn tên khác nha!');
    if (!r.ok) return msg('Chưa kết nối được máy chủ. Kiểm tra mạng rồi thử lại nhé.');
    acc = ensureStats(r.data.acc);
  }
  Store.save(acc); login(acc);
  sFan(); confetti(150);
  modal(`<div class="big">🎉</div><h2>Chào mừng ${esc(name)}!</h2><p>Bé được tặng <b>${WELCOME} 🪙</b> để mở hộp quà đầu tiên.</p><div class="row center"><button class="btn" id="mGo">🎁 Mở quà ngay</button><button class="btn ghost" id="mLater">Học trước đã</button></div>`);
  $('mGo').onclick = () => { closeModal(); openShop(); }; $('mLater').onclick = closeModal;
}
async function doLogin(e) {
  e.preventDefault();
  if (!Store.ready()) return notReady();
  const name = $('lgName').value.trim(), key = normKey(name), pw = $('lgPw').value;
  const msg = m => { $('authMsg').textContent = m; sBad(); };
  let acc = Store.cache[key];
  if (Store.mode === 'server') {
    const r = await serverLogin(name, pw);
    if (r === 'pw') return msg('Mật khẩu chưa đúng rồi. Thử lại nhé!');
    if (r === 'offline') return msg('Chưa kết nối được máy chủ. Kiểm tra mạng rồi thử lại nhé.');
    acc = r;
  } else if (acc && await hashPw(acc.salt, pw) !== acc.hash) return msg('Mật khẩu chưa đúng rồi. Thử lại nhé!');
  if (!acc) return msg('Không tìm thấy tên này. Bé kiểm tra lại hoặc tạo tài khoản mới nhé.');
  login(acc); dailyGift();
}
/* Đăng nhập qua máy chủ: trả về tài khoản, 'pw' (sai mật khẩu), 'offline', hoặc null (không có tên).
   Tài khoản của bản cũ (lưu trên trình duyệt) mà máy chủ chưa có: đưa lên máy chủ rồi xoá khỏi trình duyệt. */
async function serverLogin(name, pw) {
  let r = await Cloud.login(name, pw);
  const old = r.status === 404 ? Store.legacy(normKey(name)) : null;
  if (old && await hashPw(old.salt, pw) === old.hash) { ensureStats(old); r = await Cloud.register(old.name, pw, old); if (r.ok) Store.dropLegacy(old.key); }
  if (r.status === 401) return 'pw';
  if (r.status === 404) return null;
  if (!r.ok) return 'offline';
  const a = ensureStats(r.data.acc); Store.cache[a.key] = a;
  if (r.data.bonus) setTimeout(() => { sGood(); confetti(60); toast(`🎁 Chủ game tặng bé +${r.data.bonus} 🪙`); }, 900);
  return a;
}
function dailyGift() {
  const acc = me; if (!acc) return;
  if (acc.locked) return;
  if (acc.lastDaily !== todayStr()) { acc.lastDaily = todayStr(); addCoins(DAILY); save(); renderHeader(); setTimeout(() => { sGood(); confetti(60); toast(`🌞 Quà chào ngày mới: +${DAILY} 🪙`); }, 400); }
}
function login(acc) {
  me = ensureStats(acc); $('lgPw').value = ''; $('rgPw').value = ''; $('rgPw2').value = '';
  setCur(acc.key);
  renderHeader(); renderHome(); show('home');
  if (!me.pets.active && !me.locked) setTimeout(petStarter, 500);
  if (me.locked) setTimeout(() => toast('🔒 Tài khoản của bé đang bị khóa: bé xem được thông tin nhưng chưa chơi được.'), 400);
}
function logout() { me = null; setCur(null); renderAuth(); authTab('login'); show('auth'); }
/* Bé đang đăng nhập (chỉ là tên tài khoản, không phải tiến độ): giữ trong localStorage để tải lại trang,
   đóng tab hay mở lại từ màn hình chính vẫn vào thẳng, tới khi bấm Đăng xuất. */
function getCur() { try { return localStorage.getItem('bvht_cur') || sessionStorage.getItem('bvht_cur'); } catch (e) { return null; } }
function setCur(k) { try { if (k) localStorage.setItem('bvht_cur', k); else localStorage.removeItem('bvht_cur'); sessionStorage.removeItem('bvht_cur'); } catch (e) { } }
