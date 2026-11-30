/* ---------- Bảng xếp hạng (dùng chung cho mọi người chơi) ---------- */
function sanitizeOutfit(o) {
  const r = {}; if (o && typeof o === 'object') for (const k of SLOTS) { const v = o[k]; if (typeof v === 'string' && IT[v] && IT[v].cat === k) r[k] = v; }
  if (!r.char) r.char = 'ch_girl'; return r;
}
const LB = {
  db: null, uid: null, rows: [], unsub: null, state: 'off', canWrite: true, isOwner: false, timer: null, writing: false, again: false,
  start(db, uid, user) {
    if (this.unsub) return; this.db = db; this.uid = uid; this.state = 'loading';
    if (user) user.isOwner().then(v => { this.isOwner = !!v; if (me) renderHeader(); });
    const t = setTimeout(() => { if (this.state === 'loading') { this.state = 'slow'; refreshLB(); } }, 10000);
    this.unsub = db.collection('leaderboard').onSnapshot(snap => {
      clearTimeout(t); this.state = 'ok'; this.rows = this.flatten(snap); refreshLB();
    }, e => { clearTimeout(t); this.state = 'error'; refreshLB(); });
    this.sync(true);
  },
  // ---- bản Vercel/Supabase: hỏi /api/leaderboard định kỳ; owner = 'local' nếu tài khoản đăng nhập trên máy này ----
  serverRows: [],
  startServer() {
    this.db = 'server'; this.uid = 'local'; this.state = 'loading';
    if (location.hash === '#admin') this.askPin(); else if (Cloud.pin) this.isOwner = true;
    this.poll(); setInterval(() => this.poll(), 30000);
  },
  async poll() {
    const r = await Cloud.leaderboard();
    if (r.ok && Array.isArray(r.data.rows)) { this.state = 'ok'; this.serverRows = r.data.rows; }
    else if (this.state === 'loading') this.state = 'error';
    this.mergeServer(); refreshLB();
  },
  mergeServer() { // bản trên máy luôn mới nhất cho các bé trong nhà
    const local = Store.list().filter(a => Cloud.tokens[a.key]).map(a => ensureStats(a)), keys = new Set(local.map(a => a.key));
    const rows = this.serverRows.filter(p => p && !keys.has(p.key)).map(p => this.row('remote', p.key, p));
    for (const a of local) if (a.lbShow && !a.admin) rows.push(this.row('local', a.key, { name: a.name, grade: a.grade, correct: a.stats.correct, earned: a.stats.earned, sets: a.sets.length, items: a.items.length, week: a.stats.week, weekCorrect: a.stats.weekCorrect, weekEarned: a.stats.weekEarned, outfit: a.outfit }));
    this.rows = rows;
  },
  async askPin() {
    const pin = prompt('Mã PIN chủ game:'); if (!pin) return;
    Cloud.pin = pin; const r = await Cloud.admin({ action: 'check' });
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } // bỏ #admin để tải lại không hỏi nữa
    if (r.ok) {
      this.isOwner = true; try { sessionStorage.setItem('bvht_pin', pin); } catch (e) { }
      toast('🛠️ Đã bật quyền chủ game.'); refreshLB();
      if (me) { renderHeader(); openSettings(); }
    } else { Cloud.pin = null; toast(r.status === 403 ? 'Mã PIN chưa đúng.' : 'Chưa kiểm tra được PIN, thử lại sau nhé.'); }
  },
  row(owner, k, p) {
    return { owner, key: String(k), name: String(p.name || '').slice(0, 16) || 'Bạn nhỏ', grade: Math.min(5, Math.max(1, Math.round(+p.grade) || 1)),
      correct: Math.max(0, +p.correct || 0), earned: Math.max(0, +p.earned || 0), sets: Math.max(0, +p.sets || 0), items: Math.max(0, +p.items || 0),
      week: String(p.week || ''), weekCorrect: Math.max(0, +p.weekCorrect || 0), weekEarned: Math.max(0, +p.weekEarned || 0), outfit: sanitizeOutfit(p.outfit) };
  },
  flatten(snap) {
    const out = [];
    snap.docs.forEach(d => {
      if (!d.exists) return; const pl = (d.data() || {}).players || {};
      for (const k in pl) {
        const p = pl[k]; if (!p || typeof p !== 'object') continue;
        out.push(this.row(d.id, k, p));
      }
    });
    return out;
  },
  sync(now) {
    if (!this.db || !this.uid || !this.canWrite) return;
    clearTimeout(this.timer); this.timer = setTimeout(() => this.write(), now ? 300 : 6000);
  },
  async write() {
    if (this.db === 'server') { this.mergeServer(); refreshLB(); return; } // máy chủ tự lấy bảng từ tài khoản đã lưu
    if (this.writing) { this.again = true; return; }
    this.writing = true;
    const players = {};
    for (const a of Store.list()) {
      ensureStats(a); if (!a.lbShow || a.admin) continue;
      players[a.key] = { name: a.name, grade: a.grade, correct: a.stats.correct, earned: a.stats.earned, sets: a.sets.length, items: a.items.length, week: a.stats.week, weekCorrect: a.stats.weekCorrect, weekEarned: a.stats.weekEarned, outfit: a.outfit };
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
    if (this.db === 'server') {
      const r = await Cloud.admin({ action: 'hide', key });
      if (r.ok) { this.serverRows = this.serverRows.filter(p => p.key !== key); this.mergeServer(); refreshLB(); toast('Đã gỡ khỏi bảng xếp hạng.'); }
      else toast('Chưa gỡ được, thử lại sau nhé.');
      return;
    }
    try {
      const ref = this.db.doc('leaderboard/' + owner), snap = await ref.get();
      if (!snap.exists) return; const pl = Object.assign({}, (snap.data() || {}).players); delete pl[key];
      await ref.set({ players: pl }); toast('Đã gỡ khỏi bảng xếp hạng.');
    } catch (e) { toast('Chưa gỡ được, thử lại sau nhé.'); }
  },
  metric(r, tab) { return tab === 'week' ? (r.week === weekKey() ? r.weekEarned : 0) : tab === 'correct' ? r.correct : tab === 'earned' ? r.earned : r.sets * 1000 + r.items; },
  sorted(tab, grade) {
    return this.rows.filter(r => !grade || r.grade === grade).map(r => ({ r, v: this.metric(r, tab) })).filter(x => x.v > 0)
      .sort((a, b) => b.v - a.v || a.r.name.localeCompare(b.r.name));
  },
  rankOf(key, tab) { const i = this.sorted(tab, 0).findIndex(x => x.r.owner === this.uid && x.r.key === key); return i >= 0 ? i + 1 : 0; },
};
const LBTABS = [['week', '📅', 'Tuần này', 'xu'], ['correct', '✅', 'Tổng câu đúng', 'câu đúng'], ['earned', '🪙', 'Xu kiếm được', 'xu'], ['collect', '🧩', 'Sưu tập', '']];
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
  if (!LB.db) note = '🔌 Chưa kết nối được bảng xếp hạng. Kiểm tra mạng rồi tải lại trang nhé.';
  else if (LB.state === 'loading') note = '⏳ Đang tải bảng xếp hạng...';
  else if (LB.state === 'slow') note = '⏳ Chưa tải được bảng xếp hạng, có thể mạng đang chậm.';
  else if (LB.state === 'error') note = '⚠️ Không tải được bảng xếp hạng lúc này.';
  else if (!LB.canWrite) note = '👀 Bạn đang chỉ có quyền xem nên thành tích của bé chưa được ghi lên bảng. Hãy nhờ người chia sẻ game cấp quyền cao hơn.';
  $('lbNote').textContent = note; $('lbNote').hidden = !note;
  // công tắc hiện tên
  $('lbMe').innerHTML = me && me.admin ? `<p class="muted">🛠️ <b>${esc(me.name)}</b> là tài khoản admin nên không hiện trên bảng xếp hạng.</p>` : me ? `<label class="switch"><input type="checkbox" id="lbShow" ${me.lbShow ? 'checked' : ''}><span>Hiện <b>${esc(me.name)}</b> trên bảng xếp hạng</span></label>` : '';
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
