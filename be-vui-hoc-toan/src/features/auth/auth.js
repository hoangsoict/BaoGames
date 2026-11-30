/* ---------- Đăng nhập / Đăng ký ---------- */
let regGrade = 1, regChar = 'ch_girl';
function renderAuth() {
  const list = Store.list();
  $('accList').innerHTML = list.length ? list.map(a => `<button class="acc" data-k="${esc(a.key)}"><span class="face">${avatarSVG(a.outfit, 'face')}</span><b>${esc(a.name)}</b><small>Lớp ${a.grade}</small></button>`).join('') : '<p class="muted">Chưa có tài khoản nào trên máy này. Bấm "Tạo tài khoản" nhé!</p>';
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
async function doRegister(e) {
  e.preventDefault();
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
  const key = normKey($('lgName').value.trim()), pw = $('lgPw').value;
  let acc = Store.cache[key];
  if (Store.mode === 'server') {
    const r = await serverLogin($('lgName').value.trim(), pw, acc);
    if (r === 'pw') { $('authMsg').textContent = 'Mật khẩu chưa đúng rồi. Thử lại nhé!'; sBad(); return; }
    if (r && r !== 'offline') { login(r); return dailyGift(); }
    if (r !== 'offline') acc = null; // máy chủ không có tên này
  }
  if (!acc) { $('authMsg').textContent = 'Không tìm thấy tên này. Bé kiểm tra lại hoặc tạo tài khoản mới nhé.'; sBad(); return; }
  if (await hashPw(acc.salt, pw) !== acc.hash) { $('authMsg').textContent = 'Mật khẩu chưa đúng rồi. Thử lại nhé!'; sBad(); return; }
  login(acc); dailyGift();
}
/* Đăng nhập qua máy chủ: trả về tài khoản, 'pw' (sai mật khẩu), 'offline', hoặc null (không có tên). */
async function serverLogin(name, pw, loc) {
  let r = await Cloud.login(name, pw);
  if (r.status === 404 && loc && await hashPw(loc.salt, pw) === loc.hash) r = await Cloud.register(loc.name, pw, loc); // tài khoản cũ chỉ có trên máy này: đưa lên máy chủ
  if (r.status === 401) return 'pw';
  if (r.status === 404) return null;
  if (!r.ok) return 'offline';
  let a = r.data.acc;
  if (loc && (loc.updatedAt || 0) > (a.updatedAt || 0)) a = Object.assign(loc, { salt: a.salt, hash: a.hash }); // máy này mới hơn
  ensureStats(a); Store.cache[a.key] = a; Store.saveLocal(); Store.push(a);
  return a;
}
function dailyGift() {
  const acc = me; if (!acc) return;
  if (acc.lastDaily !== todayStr()) { acc.lastDaily = todayStr(); addCoins(DAILY); save(); renderHeader(); setTimeout(() => { sGood(); confetti(60); toast(`🌞 Quà chào ngày mới: +${DAILY} 🪙`); }, 400); }
}
function login(acc) {
  me = ensureStats(acc); $('lgPw').value = ''; $('rgPw').value = ''; $('rgPw2').value = '';
  try { sessionStorage.setItem('bvht_cur', acc.key); } catch (e) { }
  renderHeader(); renderHome(); show('home');
}
function logout() { me = null; try { sessionStorage.removeItem('bvht_cur'); } catch (e) { } renderAuth(); authTab('login'); show('auth'); }
