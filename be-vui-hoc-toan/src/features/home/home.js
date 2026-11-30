/* ---------- Trang chủ ---------- */
function renderHome() {
  const bg = me.outfit.bg && IT[me.outfit.bg];
  $('homeAvatar').innerHTML = `<svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg">${bg ? drawBg(bg) : ''}</svg>`
    + `<div class="homechar" id="homeChar" title="Bấm vào bé nè!" onclick="homeCharClick()">${avatarSVG(Object.assign({}, me.outfit, { bg: undefined }), 'full', { anim: 1 })}</div>`
    + `<div class="bubble" id="homeBubble" onclick="homeBubbleClick()"></div>` + (me.pets.active ? `<button class="homepet" title="Bấm vào thú cưng nè!" onclick="petTap(event)">${petSVG(me.pets.active, petLv(me, me.pets.active), { anim: 1 })}</button>` : '');
  startHomeActs(); startPetActs(); renderMyStats();
  $('hello').textContent = `Chào ${me.name}! 👋`;
  const done = me.sets.length, owned = me.items.length, total = Object.keys(IT).length;
  const rk = LB.rankOf(me.key, 'week');
  $('homeRank').innerHTML = rk ? `🏆 Hạng tuần này: <b>#${rk}</b>` : '';
  $('homeStats').innerHTML = `<span>✅ ${me.stats.correct} câu đúng</span><span>🏁 ${me.stats.rounds} lượt</span><span>🎒 ${owned}/${total} món</span><span>🧩 ${done}/${SETS.length} bộ</span>`;
  ensureStats(me);
  $('gradeTabs').innerHTML = [1, 2, 3, 4, 5].filter(g => g >= me.grade).map(g => `<button data-g="${g}" class="${g === me.playGrade ? 'on' : ''}">Lớp ${g}</button>`).join('');
  $('gradeTabs').querySelectorAll('button').forEach(b => b.onclick = () => { me.playGrade = +b.dataset.g; save(); renderHome(); sClick(); });
  $('levelTabs').innerHTML = LEVELS.map((l, i) => `<button data-l="${i + 1}" class="${i + 1 === me.level ? 'on' : ''}">${l.i} ${l.n}<small>+${l.pts} 🪙/câu</small></button>`).join('');
  $('levelTabs').querySelectorAll('button').forEach(b => b.onclick = () => { me.level = +b.dataset.l; save(); renderHome(); sClick(); });
  const G = GRADES[me.playGrade], cols = ['#ff7a59', '#ef476f', '#4cc9f0', '#2ec27e', '#9b5de5', '#f8961e', '#43aa8b', '#277da1', '#e76f51'];
  $('topics').innerHTML = G.topics.map(([k, ic, n], i) => `<button class="mode" data-k="${k}" style="background:${cols[i % cols.length]}"><span class="ic">${ic}</span>${n}</button>`).join('') +
    `<button class="mode" data-k="mix" style="background:#22223b"><span class="ic">🎲</span>Thử thách tổng hợp</button>`;
  $('topics').querySelectorAll('.mode').forEach(b => b.onclick = () => { sClick(); startGame(b.dataset.k); });
}

/* ---------- Cài đặt tài khoản ---------- */
function openSettings() {
  modal(`<div class="big">⚙️</div><h2>Cài đặt</h2>
    <h3>Bé đang học lớp mấy?</h3><div class="seg center" id="setGrades">${[1, 2, 3, 4, 5].map(g => `<button data-g="${g}" class="${g === me.grade ? 'on' : ''}">Lớp ${g}</button>`).join('')}</div>
    <p><small>Phần học chỉ hiện từ lớp này trở lên.</small></p>
    ${isAdmin() ? `<div class="adminbox"><h3>🛠️ Chủ game</h3>
      <p><small>Tài khoản admin vẫn chơi như một bạn bình thường nhưng có <b>xu vô hạn</b> để thử mua đồ, hộp quà, trứng, và <b>không bao giờ hiện trên bảng xếp hạng</b>.</small></p>
      <button class="btn ${me.admin ? 'gold' : 'ghost'}" id="setAdmin">🛠️ ${esc(me.name)} là tài khoản admin: ${me.admin ? 'ĐANG BẬT' : 'Tắt'}</button></div>` : ''}
    <div class="row center"><button class="btn" id="mSetOk">Xong</button></div>`);
  if ($('setAdmin')) $('setAdmin').onclick = () => {
    if (me.admin) { me.admin = false; me.coins = me.coinsSaved || 0; delete me.coinsSaved; toast('Đã thôi tài khoản admin, trả lại số xu cũ. Bé có thể bật hiện tên trong Bảng xếp hạng.'); }
    else { me.coinsSaved = me.coins; me.admin = true; toast('🛠️ Đã đặt làm tài khoản admin: xu vô hạn, ẩn khỏi bảng xếp hạng.'); }
    save(); LB.sync(true); renderHeader(); renderHome(); sClick(); openSettings();
  };
  $('setGrades').querySelectorAll('button').forEach(b => b.onclick = () => {
    me.grade = +b.dataset.g; if (me.playGrade < me.grade) me.playGrade = me.grade;
    save(); if (typeof LB !== 'undefined') LB.sync(true); sClick(); renderHome(); openSettings();
  });
  $('mSetOk').onclick = () => { closeModal(); renderHome(); };
}

/* ---------- Khung chỉ số của bé (đã cộng đồ, cấp, thưởng bộ và thú cưng) ---------- */
const STAT_TIP = { hp: 'Hết máu thì thua trận', atk: 'Sát thương mỗi câu trả lời đúng', def: 'Giảm sát thương khi bị quái đánh', crit: 'Cơ hội đánh mạnh gấp đôi', dodge: 'Cơ hội trả lời sai mà không mất máu', luck: 'Thêm xu và cơ hội rơi trứng' };
function renderMyStats() {
  const s = calcStats(me), L = levelInfo(me.stats.correct), pid = me.pets.active, p = pid && PET_BY_ID[pid];
  const rows = STAT_KEYS.map(k => `<div title="${STAT_TIP[k]}"><span>${STAT_INFO[k][0]} ${STAT_INFO[k][1]}</span><b>${s[k]}${STAT_INFO[k][2] || ''}</b></div>`).join('');
  const petLine = p ? `<p class="msline" title="Chỉ số thú cưng đang dẫn theo đã được cộng vào">${petSVG(pid, petLv(me, pid), { still: 1 })}<span><b>${esc(p.name)}</b> · cấp ${petLv(me, pid)}<br>${statText(petStats(pid, me.pets.owned[pid].exp))}${p.pas ? ` · ${p.pas.desc}` : ''}</span></p>` : '';
  const sets = Object.entries(s.sets).filter(([, n]) => n >= 2).map(([id, n]) => `<p class="msline set">${SET_BY_ID[id].icon} ${esc(SET_BY_ID[id].name)} ${n}/5: ${SET_TIERS[id].filter(t => n >= t.n).map(t => t.st ? statText(t.st) : '✨ ' + t.name).join(' · ')}</p>`).join('');
  $('homeMyStats').innerHTML = `<h3>💪 Chỉ số của bé</h3>
    <p class="mslv"><b>Cấp ${L.lv}</b><small>${L.need ? `${L.cur}/${L.need} kinh nghiệm` : 'Cấp tối đa!'}</small></p><div class="bar"><i style="width:${L.need ? L.cur / L.need * 100 : 100}%"></i></div>
    <div class="msgrid">${rows}</div>${petLine}${sets}`;
}
