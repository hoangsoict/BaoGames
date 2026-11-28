/* ===================== ỨNG DỤNG ===================== */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PRAISE = ['Giỏi quá! 🎉', 'Tuyệt vời! 🌟', 'Chính xác! 👏', 'Bé thông minh ghê! 🧠', 'Siêu quá đi! 🚀', 'Đúng rồi! 💯', 'Xuất sắc! 🏆', 'Hay lắm! 😍'];
const ENCOURAGE = ['Gần đúng rồi, thử lại nhé! 💪', 'Không sao, bé suy nghĩ thêm nha 🤔', 'Cố lên, bé làm được mà! 🌱'];
const LEVELS = [{ n: 'Dễ', i: '🐣', pts: 10 }, { n: 'Vừa', i: '🐥', pts: 15 }, { n: 'Khó', i: '🦅', pts: 20 }];
const ROUND = 10, DAILY = 30, ROUND_BONUS = 20, PERFECT_BONUS = 50, STREAK_BONUS = 10, RETRY_PTS = 5, WELCOME = 100;
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const normKey = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().replace(/[^a-z0-9]/g, '');

/* ---------- Lưu trữ: kho dữ liệu riêng của trang (nếu có) + trình duyệt ---------- */
const LS_KEY = 'beVuiHocToan_v2';
const Store = {
  cache: {}, db: null, uid: null, mode: 'local', canWrite: true, timers: {}, writing: {}, pending: {},
  loadLocal() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (e) { return {}; } },
  saveLocal() { try { localStorage.setItem(LS_KEY, JSON.stringify(this.cache)); } catch (e) { } },
  async init() {
    this.cache = this.loadLocal();
    try {
      if (!(window.claude && window.claude.use)) return;
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const col = db.collection('data/users/' + id);
      const snap = await Promise.race([col.get(), new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), 10000))]);
      this.db = db; this.uid = id; this.mode = 'cloud';
      LB.start(db, id, user);
      const remoteKeys = new Set();
      snap.docs.forEach(d => {
        if (!d.exists || !d.id.startsWith('acc_')) return;
        const a = JSON.parse(JSON.stringify(d.data())), k = d.id.slice(4); remoteKeys.add(k);
        const loc = this.cache[k];
        if (!loc || (a.updatedAt || 0) >= (loc.updatedAt || 0)) this.cache[k] = a; else this.push(loc);
      });
      for (const k in this.cache) if (!remoteKeys.has(k)) this.push(this.cache[k]);
      this.saveLocal();
    } catch (e) { this.db = null; this.mode = 'local'; }
  },
  async push(acc) {
    if (!this.db || !this.canWrite) return; const k = acc.key;
    if (this.writing[k]) { this.pending[k] = acc; return; }
    this.writing[k] = true;
    try { await this.db.collection('data/users/' + this.uid).doc('acc_' + k).set(JSON.parse(JSON.stringify(acc))); }
    catch (e) {
      if (e && e.code === 'unavailable') { setTimeout(() => this.push(acc), 1500 + Math.random() * 1500); }
      else if (e && ['invalid_argument', 'revoked', 'not_granted', 'capability_disabled'].includes(e.code)) { this.canWrite = false; this.mode = 'local'; renderStorageNote(); }
      else if (e && e.code === 'quota_exceeded') toast('Kho lưu trữ đã đầy, tiến độ chỉ được lưu trên máy này.');
    }
    this.writing[k] = false;
    if (this.pending[k]) { const n = this.pending[k]; delete this.pending[k]; this.push(n); }
  },
  save(acc) {
    acc.updatedAt = Date.now(); this.cache[acc.key] = acc; this.saveLocal();
    clearTimeout(this.timers[acc.key]); this.timers[acc.key] = setTimeout(() => this.push(acc), 800);
    LB.sync();
  },
  list() { return Object.values(this.cache).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)); },
};

async function hashPw(salt, pw) {
  const data = salt + '|' + pw;
  try { if (crypto && crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } } catch (e) { }
  let h = 2166136261; for (let i = 0; i < data.length; i++) { h ^= data.charCodeAt(i); h = Math.imul(h, 16777619); } return 'f' + (h >>> 0).toString(16);
}
const newSalt = () => { try { return [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return Math.random().toString(36).slice(2); } };

/* ---------- Âm thanh & hiệu ứng ---------- */
let ac, soundOn = true;
try { soundOn = localStorage.getItem('bvht_sound') !== '0'; } catch (e) { }
function tone(freqs, dur = 0.12, type = 'sine') {
  if (!soundOn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; const t = ac.currentTime + i * dur; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02); });
  } catch (e) { }
}
const sGood = () => tone([523, 659, 784, 1047], .1, 'triangle'), sBad = () => tone([300, 220], .16, 'sawtooth'), sFan = () => tone([523, 523, 784, 784, 880, 1047], .13, 'square'), sClick = () => tone([660], .06);
const cv = $('fx'), cx = cv.getContext('2d'); let parts = [], anim = null;
const resize = () => { cv.width = innerWidth; cv.height = innerHeight; }; addEventListener('resize', resize); resize();
function confetti(n = 80) {
  const cols = ['#ff7a59', '#ffd166', '#2ec27e', '#4cc9f0', '#9b5de5', '#ef476f'];
  for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2 + R(-80, 80), y: innerHeight / 2, vx: R(-9, 9), vy: R(-16, -6), r: R(5, 10), c: pick(cols), life: R(60, 110), rot: Math.random() * 6 });
  if (!anim) loop();
}
function loop() {
  cx.clearRect(0, 0, cv.width, cv.height); parts = parts.filter(p => p.life-- > 0);
  parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .45; p.rot += .2; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * .6); cx.restore(); });
  anim = parts.length ? requestAnimationFrame(loop) : (cx.clearRect(0, 0, cv.width, cv.height), null);
}
function floatText(fromEl, txt) {
  const r = fromEl.getBoundingClientRect(), t = $('coinPill').getBoundingClientRect();
  const s = document.createElement('div'); s.className = 'floater'; s.textContent = txt;
  s.style.left = (r.left + r.width / 2 - 30) + 'px'; s.style.top = r.top + 'px';
  s.style.setProperty('--dx', (t.left - r.left - r.width / 2 + 30) + 'px'); s.style.setProperty('--dy', (t.top - r.top) + 'px');
  document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
}
let toastT; function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); }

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
  el.textContent = Store.mode === 'cloud' ? '☁️ Tiến độ được lưu vào kho riêng của bạn, mở trên máy khác vẫn còn.' : '💾 Tiến độ đang được lưu trên trình duyệt của máy này.';
}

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
  const acc = {
    key, name, salt, hash, grade: regGrade, level: 1, coins: WELCOME, items: STARTER.slice(), frags: {}, sets: [],
    outfit: girl ? { char: 'ch_girl', hair: 'hr_long', top: 'tp_tee_r', bottom: 'bt_skirt', shoes: 'sh_white', bg: 'bg_class', blush: 'mk_blush_p' } : { char: 'ch_boy', hair: 'hr_short', top: 'tp_tee_b', bottom: 'bt_short', shoes: 'sh_white', bg: 'bg_class' },
    stats: { correct: 0, rounds: 0, perfect: 0, boxes: 0, earned: 0 }, lbShow: true, lastDaily: todayStr(), createdAt: Date.now(),
  };
  ensureStats(acc); Store.save(acc); login(acc);
  sFan(); confetti(150);
  modal(`<div class="big">🎉</div><h2>Chào mừng ${esc(name)}!</h2><p>Bé được tặng <b>${WELCOME} 🪙</b> để mở hộp quà đầu tiên.</p><div class="row center"><button class="btn" id="mGo">🎁 Mở quà ngay</button><button class="btn ghost" id="mLater">Học trước đã</button></div>`);
  $('mGo').onclick = () => { closeModal(); openShop(); }; $('mLater').onclick = closeModal;
}
async function doLogin(e) {
  e.preventDefault();
  const key = normKey($('lgName').value.trim()), pw = $('lgPw').value, acc = Store.cache[key];
  if (!acc) { $('authMsg').textContent = 'Không tìm thấy tên này. Bé kiểm tra lại hoặc tạo tài khoản mới nhé.'; sBad(); return; }
  if (await hashPw(acc.salt, pw) !== acc.hash) { $('authMsg').textContent = 'Mật khẩu chưa đúng rồi. Thử lại nhé!'; sBad(); return; }
  login(acc);
  if (acc.lastDaily !== todayStr()) { acc.lastDaily = todayStr(); addCoins(DAILY); save(); renderHeader(); setTimeout(() => { sGood(); confetti(60); toast(`🌞 Quà chào ngày mới: +${DAILY} 🪙`); }, 400); }
}
function login(acc) {
  me = ensureStats(acc); $('lgPw').value = ''; $('rgPw').value = ''; $('rgPw2').value = '';
  try { sessionStorage.setItem('bvht_cur', acc.key); } catch (e) { }
  renderHeader(); renderHome(); show('home');
}
function logout() { me = null; try { sessionStorage.removeItem('bvht_cur'); } catch (e) { } renderAuth(); authTab('login'); show('auth'); }

/* ---------- Trang chủ ---------- */
function renderHome() {
  $('homeAvatar').innerHTML = avatarSVG(me.outfit);
  $('hello').textContent = `Chào ${me.name}! 👋`;
  const done = me.sets.length, owned = me.items.length, total = Object.keys(IT).length;
  const rk = LB.rankOf(me.key, 'week');
  $('homeRank').innerHTML = rk ? `🏆 Hạng tuần này: <b>#${rk}</b>` : '';
  $('homeStats').innerHTML = `<span>✅ ${me.stats.correct} câu đúng</span><span>🏁 ${me.stats.rounds} lượt</span><span>🎒 ${owned}/${total} món</span><span>🧩 ${done}/${SETS.length} bộ</span>`;
  $('gradeTabs').innerHTML = [1, 2, 3, 4, 5].map(g => `<button data-g="${g}" class="${g === me.grade ? 'on' : ''}">Lớp ${g}</button>`).join('');
  $('gradeTabs').querySelectorAll('button').forEach(b => b.onclick = () => { me.grade = +b.dataset.g; save(); renderHome(); sClick(); });
  $('levelTabs').innerHTML = LEVELS.map((l, i) => `<button data-l="${i + 1}" class="${i + 1 === me.level ? 'on' : ''}">${l.i} ${l.n}<small>+${l.pts} 🪙/câu</small></button>`).join('');
  $('levelTabs').querySelectorAll('button').forEach(b => b.onclick = () => { me.level = +b.dataset.l; save(); renderHome(); sClick(); });
  const G = GRADES[me.grade], cols = ['#ff7a59', '#ef476f', '#4cc9f0', '#2ec27e', '#9b5de5', '#f8961e', '#43aa8b', '#277da1', '#e76f51'];
  $('topics').innerHTML = G.topics.map(([k, ic, n], i) => `<button class="mode" data-k="${k}" style="background:${cols[i % cols.length]}"><span class="ic">${ic}</span>${n}</button>`).join('') +
    `<button class="mode" data-k="mix" style="background:#22223b"><span class="ic">🎲</span>Thử thách tổng hợp</button>`;
  $('topics').querySelectorAll('.mode').forEach(b => b.onclick = () => { sClick(); startGame(b.dataset.k); });
}

/* ---------- Trò chơi ---------- */
function startGame(topic) {
  game = { topic, i: 0, correct: 0, streak: 0, earned: 0, tries: 0, cur: null, locked: false };
  show('game'); nextQ();
}
function makeQ() {
  const keys = GRADES[me.grade].topics.map(t => t[0]);
  const k = game.topic === 'mix' ? pick(keys) : game.topic;
  return GEN[k](me.level);
}
function nextQ() {
  if (game.i >= ROUND) return endRound();
  const q = game.cur = makeQ(); game.tries = 0; game.locked = false;
  $('prog').style.width = (game.i / ROUND * 100) + '%';
  $('qNum').textContent = `Câu ${game.i + 1}/${ROUND}`;
  $('roundCoins').textContent = `+${game.earned} 🪙`;
  $('qText').textContent = q.q;
  $('qVisual').innerHTML = q.vis || '';
  $('qBig').innerHTML = q.big || '';
  $('qBig').classList.toggle('long', (q.big || '').replace(/<[^>]+>/g, '').length > 16);
  $('feedback').textContent = ''; $('feedback').className = 'feedback'; $('hint').textContent = '';
  $('streak').textContent = game.streak >= 2 ? `🔥 ${game.streak}` : '';
  const box = $('choices'); box.className = 'choices' + (q.cols === 3 ? ' three' : '') + (q.ch.some(c => c.length > 8) ? ' text' : ''); box.innerHTML = '';
  q.ch.forEach(c => { const b = document.createElement('button'); b.className = 'choice'; b.textContent = c; b.onclick = () => answer(b, c); box.appendChild(b); });
}
function answer(btn, val) {
  if (game.locked) return;
  const q = game.cur;
  if (val === q.ans) {
    game.locked = true; btn.classList.add('right');
    const first = game.tries === 0;
    let pts = first ? LEVELS[me.level - 1].pts : RETRY_PTS, bonus = false;
    ensureStats(me);
    if (first) { game.streak++; game.correct++; me.stats.correct++; me.stats.weekCorrect++; if (game.streak % 3 === 0) { pts += STREAK_BONUS; bonus = true; } } else game.streak = 0;
    game.earned += pts; addCoins(pts); save();
    sGood(); floatText(btn, `+${pts} 🪙`); confetti(bonus ? 120 : 50);
    $('feedback').className = 'feedback good'; $('feedback').textContent = pick(PRAISE) + (bonus ? ` Chuỗi ${game.streak} câu, thưởng thêm ${STREAK_BONUS} 🪙!` : '');
    $('hint').textContent = ''; renderHeader();
    game.i++; setTimeout(nextQ, 1100);
  } else {
    game.tries++; game.streak = 0; btn.classList.add('wrong'); btn.disabled = true; sBad();
    $('streak').textContent = '';
    $('feedback').className = 'feedback bad'; $('feedback').textContent = pick(ENCOURAGE);
    $('hint').textContent = '💡 Gợi ý: ' + q.hint;
    if (game.tries >= 2) {
      game.locked = true;
      [...$('choices').children].forEach(b => { if (b.textContent === q.ans) b.classList.add('right'); });
      $('feedback').textContent = `Đáp án là ${q.ans}. Câu sau bé sẽ làm được! 🌈`;
      game.i++; setTimeout(nextQ, 2600);
    }
  }
}
function endRound() {
  $('prog').style.width = '100%';
  me.stats.rounds++;
  let bonus = ROUND_BONUS; const perfect = game.correct === ROUND;
  if (perfect) { bonus += PERFECT_BONUS; me.stats.perfect++; }
  addCoins(bonus); game.earned += bonus; save(); LB.sync(true); renderHeader();
  const stars = game.correct >= 9 ? 3 : game.correct >= 6 ? 2 : game.correct >= 3 ? 1 : 0;
  const msg = stars === 3 ? 'Bé là thiên tài toán học! 🏆' : stars === 2 ? 'Giỏi lắm! Cố thêm chút nữa là 3 sao! 🌟' : stars === 1 ? 'Bé đã cố gắng rất tốt! Chơi lại nhé 💪' : 'Luyện thêm một lượt nữa là giỏi ngay! 🌱';
  sFan(); confetti(200);
  const cheapest = BOXES[0].cost;
  modal(`<div class="big">${stars === 3 ? '🏆' : stars === 2 ? '🥈' : '🎖️'}</div><h2>Hoàn thành!</h2>
    <div class="stars-row">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
    <p>Đúng ngay lần đầu: <span class="badge">${game.correct}/${ROUND}</span></p>
    <p>Thưởng hoàn thành: <b>+${ROUND_BONUS} 🪙</b>${perfect ? ` · Điểm tuyệt đối: <b>+${PERFECT_BONUS} 🪙</b>` : ''}</p>
    <p class="earn">Lượt này kiếm được <b>${game.earned} 🪙</b></p>
    <p>${esc(me.name)} ơi, ${msg}</p>
    <div class="row center">
      <button class="btn" id="mAgain">🔁 Chơi lại</button>
      ${me.coins >= cheapest ? '<button class="btn gold" id="mShop">🎁 Mở quà</button>' : ''}
      <button class="btn ghost" id="mHome">🏠 Về nhà</button>
    </div>`);
  $('mAgain').onclick = () => { closeModal(); startGame(game.topic); };
  $('mHome').onclick = () => { closeModal(); renderHome(); show('home'); };
  if ($('mShop')) $('mShop').onclick = () => { closeModal(); openShop(); };
}

/* ---------- Tủ đồ ---------- */
const WTABS = [['char', '🧒', 'Nhân vật'], ['hair', '💇', 'Tóc'], ['top', '👕', 'Áo'], ['bottom', '👖', 'Quần, váy'], ['dress', '👗', 'Đầm'], ['shoes', '👟', 'Giày'], ['hat', '🎀', 'Mũ, nơ'], ['glasses', '🕶️', 'Kính'], ['neck', '📿', 'Vòng cổ'], ['hand', '🧸', 'Cầm tay'], ['back', '🦋', 'Sau lưng'], ['makeup', '💄', 'Trang điểm'], ['bg', '🖼️', 'Phông nền']];
const MAKEUP = [['blush', 'Má hồng'], ['lips', 'Son môi'], ['eyeshadow', 'Phấn mắt'], ['sticker', 'Hình dán mặt']];
const FACE_CATS = ['hair', 'hat', 'glasses', 'blush', 'lips', 'eyeshadow', 'sticker'];
let wTab = 'char';
function openWardrobe() { renderWardrobe(); show('wardrobe'); }
function tile(id) {
  const it = IT[id], owned = me.items.includes(id), on = me.outfit[it.cat] === id;
  const mode = FACE_CATS.includes(it.cat) ? 'face' : 'full';
  if (!owned) return `<div class="tile locked" style="--rc:${RAR[it.r].col}" title="Mở hộp quà để nhận"><div class="q">${it.set ? SET_BY_ID[it.set].icon : '❓'}</div><small>${it.set ? 'Mảnh ghép bộ' : RAR[it.r].n}</small></div>`;
  return `<button class="tile ${on ? 'on' : ''}" data-id="${id}" style="--rc:${RAR[it.r].col}"><div class="thumb ${mode}">${avatarSVG(previewWith(me.outfit, id), mode)}</div><small>${esc(it.name)}</small>${on ? '<i class="tick">✔</i>' : ''}</button>`;
}
function renderWardrobe() {
  $('wAvatar').innerHTML = avatarSVG(me.outfit);
  $('wTabs').innerHTML = WTABS.map(([k, ic, n]) => `<button data-t="${k}" class="${k === wTab ? 'on' : ''}">${ic} ${n}</button>`).join('');
  $('wTabs').querySelectorAll('button').forEach(b => b.onclick = () => { wTab = b.dataset.t; renderWardrobe(); sClick(); });
  const ids = cat => Object.values(IT).filter(i => i.cat === cat).sort((a, b) => (me.items.includes(b.id) - me.items.includes(a.id)) || ('sclre'.indexOf(a.r) - 'sclre'.indexOf(b.r))).map(i => i.id);
  let html = '';
  if (wTab === 'makeup') html = MAKEUP.map(([c, n]) => `<h3>${n}</h3><div class="tiles">${ids(c).map(tile).join('')}</div>`).join('');
  else html = `<div class="tiles">${ids(wTab).map(tile).join('')}</div>`;
  const optional = !REQUIRED.includes(wTab) && wTab !== 'makeup';
  $('wGrid').innerHTML = (optional ? `<p class="muted">Bấm lần nữa vào món đang mặc để tháo ra.</p>` : wTab === 'makeup' ? `<p class="muted">Bấm lần nữa để xoá lớp trang điểm.</p>` : '') +
    (wTab === 'dress' ? `<p class="muted">Mặc đầm sẽ thay cho áo và quần. Chọn lại áo hoặc quần để cởi đầm.</p>` : '') + html;
  $('wGrid').querySelectorAll('button.tile').forEach(b => b.onclick = () => {
    const id = b.dataset.id, it = IT[id];
    me.outfit = equip(me.outfit, id);
    if ((it.cat === 'top' || it.cat === 'bottom')) delete me.outfit.dress;
    sClick(); save(); renderWardrobe(); renderHeader();
  });
}

/* ---------- Hộp quà ---------- */
function openShop() { renderShop(); show('shop'); }
function renderShop() {
  $('shopCoins').textContent = me.coins;
  $('boxes').innerHTML = BOXES.map(b => {
    const can = me.coins >= b.cost; const odds = Object.entries(b.odds).filter(([, v]) => v > 0).map(([k, v]) => `<span style="color:${RAR[k].col}">${RAR[k].n} ${Math.round(v * 100)}%</span>`).join(' · ');
    return `<div class="boxcard" style="--bc:${b.color}"><div class="boxic">${b.icon}</div><h3>${b.name}</h3><p><b>${b.rolls} món quà</b> · ${Math.round(b.frag * 100)}% có mảnh ghép bộ</p><p class="odds">${odds}</p>
      <button class="btn ${can ? 'gold' : 'ghost'}" data-b="${b.id}" ${can ? '' : 'disabled'}>${b.cost} 🪙 ${can ? '· Mở!' : ''}</button>${can ? '' : `<small class="muted">Cần thêm ${b.cost - me.coins} 🪙</small>`}</div>`;
  }).join('');
  $('boxes').querySelectorAll('button[data-b]').forEach(btn => btn.onclick = () => doOpen(BOXES.find(b => b.id === btn.dataset.b)));
}
function doOpen(box) {
  if (me.coins < box.cost) return;
  const res = openBox(me, box); me.stats.boxes++; save(); renderHeader();
  modal(`<div class="opening"><div class="boxbig shake">${box.icon}</div><p>Đang mở ${box.name}...</p></div>`);
  tone([392, 440, 494, 523, 587, 659], .09, 'triangle');
  setTimeout(() => {
    sFan(); confetti(res.some(r => r.complete) ? 260 : 140);
    const cards = res.map(r => {
      const it = IT[r.id], mode = it.cat === 'char' ? 'full' : FACE_CATS.includes(it.cat) ? 'face' : 'full';
      const pv = avatarSVG(previewWith(me.outfit, r.id), mode);
      let tag;
      if (r.dup) tag = `<span class="tag dup">Đã có · +${r.refund} 🪙</span>`;
      else if (r.type === 'frag') tag = r.complete ? `<span class="tag done">🎊 HOÀN THÀNH BỘ! +${SET_BONUS} 🪙</span>` : `<span class="tag frag">🧩 Mảnh ${r.have}/${r.total} · ${esc(SET_BY_ID[r.set].name)}</span>`;
      else tag = `<span class="tag new">MỚI!</span>`;
      const locked = r.type === 'frag' && !r.complete && !r.dup;
      return `<div class="prize" style="--rc:${RAR[it.r].col}"><div class="thumb ${mode} ${locked ? 'frag' : ''}">${pv}</div><b>${esc(it.name)}</b><small style="color:${RAR[it.r].col}">${it.cat === 'char' ? 'Nhân vật · ' : ''}${RAR[it.r].n}</small>${tag}${!r.dup && !locked && r.type === 'item' ? `<button class="mini" data-wear="${r.id}">👗 Mặc thử</button>` : ''}</div>`;
    }).join('');
    const done = res.filter(r => r.complete).map(r => SET_BY_ID[r.set]);
    modal(`<h2>${box.icon} Quà của bé!</h2><div class="prizes">${cards}</div>
      ${done.map(s => `<p class="earn">${s.icon} Bé đã mở khóa trọn bộ <b>${esc(s.name)}</b>! Vào Bộ sưu tập để mặc cả bộ nhé.</p>`).join('')}
      <div class="row center">${me.coins >= box.cost ? `<button class="btn gold" id="mMore">Mở tiếp (${box.cost} 🪙)</button>` : ''}<button class="btn" id="mWard">👗 Tủ đồ</button><button class="btn ghost" id="mClose">Đóng</button></div>`);
    $('modal').querySelectorAll('[data-wear]').forEach(b => b.onclick = () => { const id = b.dataset.wear, it = IT[id]; me.outfit = equip(Object.assign({}, me.outfit, { [it.cat]: undefined }), id); if (it.cat === 'top' || it.cat === 'bottom') delete me.outfit.dress; save(); renderHeader(); closeModal(); wTab = it.cat === 'blush' || it.cat === 'lips' || it.cat === 'eyeshadow' || it.cat === 'sticker' ? 'makeup' : it.cat; openWardrobe(); });
    if ($('mMore')) $('mMore').onclick = () => doOpen(box);
    $('mWard').onclick = () => { closeModal(); openWardrobe(); };
    $('mClose').onclick = () => { closeModal(); renderShop(); };
    renderShop();
  }, 1400);
}

/* ---------- Bộ sưu tập ---------- */
function openCollection() { renderCollection(); show('collection'); }
function renderCollection() {
  const all = Object.values(IT), owned = all.filter(i => me.items.includes(i.id)).length;
  $('colSummary').innerHTML = `<div class="bar"><i style="width:${owned / all.length * 100}%"></i></div><p>Đã sưu tầm <b>${owned}/${all.length}</b> món · Hoàn thành <b>${me.sets.length}/${SETS.length}</b> bộ</p>`;
  $('sets').innerHTML = SETS.map(s => {
    const have = me.frags[s.id] || [], done = me.sets.includes(s.id);
    const full = {}; s.items.forEach(([id]) => { full[IT[id].cat] = id; });
    const outfitAll = Object.assign({}, me.outfit, full); if (full.top || full.bottom) delete outfitAll.dress;
    return `<div class="setcard ${done ? 'done' : ''}"><div class="setprev">${done ? avatarSVG(outfitAll) : `<div class="silh">${avatarSVG(Object.assign({}, outfitAll, { bg: undefined }))}<b>?</b></div>`}</div>
      <div class="setinfo"><h3>${s.icon} ${esc(s.name)}</h3><div class="bar"><i style="width:${have.length / s.items.length * 100}%"></i></div><small>${have.length}/${s.items.length} mảnh ghép</small>
      <div class="pieces">${s.items.map(([id]) => { const got = have.includes(id), it = IT[id], m = FACE_CATS.includes(it.cat) ? 'face' : 'full'; return `<div class="piece ${got ? 'got' : ''}" title="${esc(it.name)}">${got ? `<div class="thumb ${m}">${avatarSVG(previewWith(me.outfit, id), m)}</div>` : '🔒'}<small>${got ? esc(it.name) : '???'}</small></div>`; }).join('')}</div>
      ${done ? `<button class="btn" data-wearset="${s.id}">✨ Mặc cả bộ</button>` : `<p class="muted">Mở hộp quà để tìm các mảnh còn thiếu. Đủ ${s.items.length} mảnh sẽ mặc được cả bộ và nhận thêm ${SET_BONUS} 🪙.</p>`}</div></div>`;
  }).join('');
  $('sets').querySelectorAll('[data-wearset]').forEach(b => b.onclick = () => {
    const s = SET_BY_ID[b.dataset.wearset]; s.items.forEach(([id]) => { me.outfit[IT[id].cat] = id; });
    if (s.items.some(([id]) => ['top', 'bottom'].includes(IT[id].cat))) delete me.outfit.dress;
    save(); renderHeader(); sFan(); confetti(120); toast(`${s.icon} Đã mặc bộ ${s.name}!`); renderCollection();
  });
  const chars = CHARS.map(c => { const got = me.items.includes(c.id); return `<div class="piece big ${got ? 'got' : ''}" style="--rc:${RAR[c.r].col}">${got ? `<div class="thumb face">${avatarSVG(Object.assign({}, me.outfit, { char: c.id, hair: undefined, hat: undefined, glasses: undefined }), 'face')}</div>` : '❓'}<small>${got ? esc(c.name) : RAR[c.r].n}</small></div>`; }).join('');
  $('charGallery').innerHTML = chars;
}

/* ---------- Bảng xếp hạng (dùng chung cho mọi người chơi) ---------- */
function sanitizeOutfit(o) {
  const r = {}; if (o && typeof o === 'object') for (const k of SLOTS) { const v = o[k]; if (typeof v === 'string' && IT[v] && IT[v].cat === k) r[k] = v; }
  if (!r.char) r.char = 'ch_girl'; return r;
}
const LB = {
  db: null, uid: null, rows: [], unsub: null, state: 'off', canWrite: true, isOwner: false, timer: null, writing: false, again: false,
  start(db, uid, user) {
    if (this.unsub) return; this.db = db; this.uid = uid; this.state = 'loading';
    if (user) user.isOwner().then(v => { this.isOwner = !!v; });
    const t = setTimeout(() => { if (this.state === 'loading') { this.state = 'slow'; refreshLB(); } }, 10000);
    this.unsub = db.collection('leaderboard').onSnapshot(snap => {
      clearTimeout(t); this.state = 'ok'; this.rows = this.flatten(snap); refreshLB();
    }, e => { clearTimeout(t); this.state = 'error'; refreshLB(); });
    this.sync(true);
  },
  flatten(snap) {
    const out = [];
    snap.docs.forEach(d => {
      if (!d.exists) return; const pl = (d.data() || {}).players || {};
      for (const k in pl) {
        const p = pl[k]; if (!p || typeof p !== 'object') continue;
        out.push({ owner: d.id, key: String(k), name: String(p.name || '').slice(0, 16) || 'Bạn nhỏ', grade: Math.min(5, Math.max(1, Math.round(+p.grade) || 1)),
          correct: Math.max(0, +p.correct || 0), earned: Math.max(0, +p.earned || 0), sets: Math.max(0, +p.sets || 0), items: Math.max(0, +p.items || 0),
          week: String(p.week || ''), weekCorrect: Math.max(0, +p.weekCorrect || 0), outfit: sanitizeOutfit(p.outfit) });
      }
    });
    return out;
  },
  sync(now) {
    if (!this.db || !this.uid || !this.canWrite) return;
    clearTimeout(this.timer); this.timer = setTimeout(() => this.write(), now ? 300 : 6000);
  },
  async write() {
    if (this.writing) { this.again = true; return; }
    this.writing = true;
    const players = {};
    for (const a of Store.list()) {
      ensureStats(a); if (!a.lbShow) continue;
      players[a.key] = { name: a.name, grade: a.grade, correct: a.stats.correct, earned: a.stats.earned, sets: a.sets.length, items: a.items.length, week: a.stats.week, weekCorrect: a.stats.weekCorrect, outfit: a.outfit };
    }
    try { await this.db.doc('leaderboard/' + this.uid).set({ players }); }
    catch (e) {
      if (e && e.code === 'unavailable') setTimeout(() => this.sync(true), 2500);
      else if (e && e.code !== 'resource_exhausted') { this.canWrite = false; refreshLB(); }
    }
    this.writing = false;
    if (this.again) { this.again = false; this.write(); }
  },
  async remove(owner, key) { // chỉ chủ game: gỡ một người khỏi bảng
    try {
      const ref = this.db.doc('leaderboard/' + owner), snap = await ref.get();
      if (!snap.exists) return; const pl = Object.assign({}, (snap.data() || {}).players); delete pl[key];
      await ref.set({ players: pl }); toast('Đã gỡ khỏi bảng xếp hạng.');
    } catch (e) { toast('Chưa gỡ được, thử lại sau nhé.'); }
  },
  metric(r, tab) { return tab === 'week' ? (r.week === weekKey() ? r.weekCorrect : 0) : tab === 'correct' ? r.correct : tab === 'earned' ? r.earned : r.sets * 1000 + r.items; },
  sorted(tab, grade) {
    return this.rows.filter(r => !grade || r.grade === grade).map(r => ({ r, v: this.metric(r, tab) })).filter(x => x.v > 0)
      .sort((a, b) => b.v - a.v || a.r.name.localeCompare(b.r.name));
  },
  rankOf(key, tab) { const i = this.sorted(tab, 0).findIndex(x => x.r.owner === this.uid && x.r.key === key); return i >= 0 ? i + 1 : 0; },
};
const LBTABS = [['week', '📅', 'Tuần này', 'câu đúng'], ['correct', '✅', 'Tổng câu đúng', 'câu đúng'], ['earned', '🪙', 'Xu kiếm được', 'xu'], ['collect', '🧩', 'Sưu tập', '']];
let lbTab = 'week', lbGrade = 0;
function openLB() { renderLB(); show('leader'); }
function refreshLB() {
  if ($('leader').classList.contains('active')) renderLB();
  if (me && $('home').classList.contains('active')) { const rk = LB.rankOf(me.key, 'week'); $('homeRank').innerHTML = rk ? `🏆 Hạng tuần này: <b>#${rk}</b>` : ''; }
}
function renderLB() {
  $('lbTabs').innerHTML = LBTABS.map(([k, ic, n]) => `<button data-t="${k}" class="${k === lbTab ? 'on' : ''}">${ic} ${n}</button>`).join('');
  $('lbTabs').querySelectorAll('button').forEach(b => b.onclick = () => { lbTab = b.dataset.t; renderLB(); sClick(); });
  $('lbGrades').innerHTML = [0, 1, 2, 3, 4, 5].map(g => `<button data-g="${g}" class="${g === lbGrade ? 'on' : ''}">${g ? 'Lớp ' + g : 'Tất cả'}</button>`).join('');
  $('lbGrades').querySelectorAll('button').forEach(b => b.onclick = () => { lbGrade = +b.dataset.g; renderLB(); sClick(); });
  // ghi chú trạng thái
  let note = '';
  if (!LB.db) note = '🔌 Bảng xếp hạng cần mở game qua link chia sẻ trên claude.ai và đăng nhập Claude. Hiện bé vẫn chơi bình thường, tiến độ lưu trên máy này.';
  else if (LB.state === 'loading') note = '⏳ Đang tải bảng xếp hạng...';
  else if (LB.state === 'slow') note = '⏳ Chưa tải được bảng xếp hạng, có thể mạng đang chậm.';
  else if (LB.state === 'error') note = '⚠️ Không tải được bảng xếp hạng lúc này.';
  else if (!LB.canWrite) note = '👀 Bạn đang chỉ có quyền xem nên thành tích của bé chưa được ghi lên bảng. Hãy nhờ người chia sẻ game cấp quyền cao hơn.';
  $('lbNote').textContent = note; $('lbNote').hidden = !note;
  // công tắc hiện tên
  $('lbMe').innerHTML = me ? `<label class="switch"><input type="checkbox" id="lbShow" ${me.lbShow ? 'checked' : ''}><span>Hiện <b>${esc(me.name)}</b> trên bảng xếp hạng</span></label>` : '';
  if ($('lbShow')) $('lbShow').onchange = e => { me.lbShow = e.target.checked; save(); LB.sync(true); toast(me.lbShow ? 'Đã hiện tên trên bảng xếp hạng.' : 'Đã ẩn tên khỏi bảng xếp hạng.'); };
  const list = LB.sorted(lbTab, lbGrade), unit = LBTABS.find(t => t[0] === lbTab)[3];
  const val = x => lbTab === 'collect' ? `${x.r.sets} bộ · ${x.r.items} món` : `${x.v} ${unit}`;
  const mine = x => x.r.owner === LB.uid;
  const medal = ['🥇', '🥈', '🥉'];
  // bục vinh quang: hạng 2 - 1 - 3
  const top = list.slice(0, 3), order = [1, 0, 2].filter(i => top[i]);
  $('podium').innerHTML = order.map(i => { const x = top[i]; return `<div class="pod p${i + 1} ${mine(x) ? 'me' : ''}"><div class="pav">${avatarSVG(x.r.outfit)}</div><div class="medal">${medal[i]}</div><b class="nm"></b><small>Lớp ${x.r.grade} · ${esc(val(x))}</small><div class="step">${i + 1}</div></div>`; }).join('');
  $('podium').querySelectorAll('.nm').forEach((el, j) => { el.textContent = top[order[j]].r.name; });
  const rest = list.slice(3, 100);
  $('lbList').innerHTML = rest.map((x, i) => `<div class="lbrow ${mine(x) ? 'me' : ''}"><span class="rk">${i + 4}</span><span class="face">${avatarSVG(x.r.outfit, 'face')}</span><span class="nm"></span><small>Lớp ${x.r.grade}</small><b>${esc(val(x))}</b>${LB.isOwner && !mine(x) ? `<button class="rm" data-o="${esc(x.r.owner)}" data-k="${esc(x.r.key)}" title="Gỡ khỏi bảng">✖</button>` : ''}</div>`).join('');
  $('lbList').querySelectorAll('.nm').forEach((el, i) => { el.textContent = rest[i].r.name + (mine(rest[i]) ? ' (nhà mình)' : ''); });
  if (LB.isOwner) $('podium').querySelectorAll('.pod').forEach((el, j) => { const x = top[order[j]]; if (!mine(x)) { const b = document.createElement('button'); b.className = 'rm'; b.textContent = '✖'; b.title = 'Gỡ khỏi bảng'; b.onclick = () => LB.remove(x.r.owner, x.r.key); el.appendChild(b); } });
  $('lbList').querySelectorAll('.rm').forEach(b => b.onclick = () => LB.remove(b.dataset.o, b.dataset.k));
  $('lbEmpty').hidden = list.length > 0 || !LB.db || LB.state !== 'ok';
  const rk = me ? LB.sorted(lbTab, lbGrade).findIndex(x => mine(x) && x.r.key === me.key) : -1;
  $('lbMine').textContent = me && rk >= 0 ? `${me.name} đang đứng hạng ${rk + 1} trong ${list.length} bạn. Cố lên nào! 💪` : '';
}

/* ---------- Cài lên điện thoại / máy tính ---------- */
function showInstall() {
  modal(`<div class="big">📱</div><h2>Cài game lên màn hình chính</h2>
  <div class="steps">
    <h3>🤖 Điện thoại Android</h3>
    <ol><li>Mở link game bằng <b>Chrome</b> trên điện thoại và đăng nhập Claude.</li><li>Bấm nút <b>⋮</b> ở góc trên bên phải.</li><li>Chọn <b>Thêm vào màn hình chính</b> (hoặc <b>Cài đặt ứng dụng</b>), đặt tên "Bé Vui Học Toán" rồi bấm <b>Thêm</b>.</li><li>Biểu tượng game sẽ xuất hiện trên màn hình chính, bé bấm vào là chơi.</li></ol>
    <h3>🍎 iPhone, iPad</h3>
    <ol><li>Mở link game bằng <b>Safari</b> và đăng nhập Claude.</li><li>Bấm nút <b>Chia sẻ</b> (hình ô vuông có mũi tên lên).</li><li>Chọn <b>Thêm vào MH chính</b>.</li></ol>
    <p class="muted">Biểu tượng này mở thẳng trang game nên cần có mạng. Tài khoản, xu và đồ sưu tầm của bé được giữ nguyên.</p>
  </div><button class="btn" id="mOk">Đã hiểu</button>`);
  $('mOk').onclick = closeModal;
}

/* ---------- Hộp thoại ---------- */
function modal(html) { $('modal').innerHTML = html; $('overlay').classList.add('show'); }
function closeModal() { $('overlay').classList.remove('show'); }

/* ---------- Gắn sự kiện ---------- */
$('tabLogin').onclick = () => authTab('login');
$('tabReg').onclick = () => authTab('reg');
$('loginBox').onsubmit = doLogin;
$('regBox').onsubmit = doRegister;
document.querySelectorAll('[data-eye]').forEach(b => b.onclick = () => { const i = $(b.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password'; });
$('soundBtn').onclick = () => { soundOn = !soundOn; try { localStorage.setItem('bvht_sound', soundOn ? '1' : '0'); } catch (e) { } renderHeader(); };
$('logoutBtn').onclick = logout;
$('homeBtn').onclick = () => { renderHome(); show('home'); };
$('btnWard').onclick = openWardrobe; $('btnLB').onclick = openLB;
document.querySelectorAll('[data-install]').forEach(b => b.onclick = showInstall); $('btnShop').onclick = openShop; $('btnCol').onclick = openCollection;
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { renderHome(); show('home'); });
$('gameBack').onclick = () => { renderHome(); show('home'); };
$('coinPill').onclick = () => me && openShop();
document.addEventListener('keydown', e => {
  if (!$('game').classList.contains('active') || $('overlay').classList.contains('show')) return;
  const n = +e.key, btns = [...$('choices').children];
  if (n >= 1 && n <= btns.length && !btns[n - 1].disabled) btns[n - 1].click();
});

(async () => {
  renderAuth(); authTab(Store.list().length ? 'login' : 'reg'); show('auth');
  await Store.init();
  let cur = null; try { cur = sessionStorage.getItem('bvht_cur'); } catch (e) { }
  if (!me && cur && Store.cache[cur]) login(Store.cache[cur]);
  else if (!me) renderAuth();
})();
