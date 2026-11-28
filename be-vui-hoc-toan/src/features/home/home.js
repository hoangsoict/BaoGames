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
