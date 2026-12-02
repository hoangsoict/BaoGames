/* ---------- Quản lý tài khoản (chỉ tài khoản "admin" trên bản Vercel) ---------- */
let admRows = [];
async function openAdmin() {
  if (!isAdmin() || Store.mode !== 'server') return;
  $('admQ').value = ''; show('admin'); await loadAdmin();
}
async function loadAdmin() {
  const note = $('admNote'); note.hidden = false; note.textContent = '⏳ Đang tải danh sách...';
  const r = await Cloud.admin({ action: 'list' });
  if (!r.ok) { note.textContent = r.status === 403 ? '⚠️ Phiên admin đã hết hạn, hãy đăng xuất rồi đăng nhập lại.' : '⚠️ Chưa tải được danh sách, thử lại sau nhé.'; return; }
  admRows = r.data.rows || []; note.hidden = true; renderAdmin();
}
function renderAdmin() {
  const q = normKey($('admQ').value), rows = admRows.filter(x => !q || normKey(x.name).includes(q));
  $('admList').innerHTML = rows.map(x => `<div class="admrow ${x.locked ? 'lock' : ''}"><div class="who"><b>${esc(x.name)}${x.admin ? ' 🛠️' : ''}${x.locked ? ' 🔒' : ''}</b>
    <small>Lớp ${x.grade} · ${x.correct} câu đúng · ${x.coins} 🪙${x.pending ? ` (+${x.pending} chờ cộng)` : ''}</small></div>`
    + (x.admin ? '' : `<div class="acts"><button class="btn small ghost" data-a="grant" data-k="${esc(x.key)}">🪙 Tặng xu</button><button class="btn small ghost" data-a="lock" data-k="${esc(x.key)}">${x.locked ? '🔓 Mở khóa' : '🔒 Khóa'}</button><button class="btn small ghost" data-a="del" data-k="${esc(x.key)}">🗑️ Xóa</button></div>`) + '</div>').join('')
    || '<p class="muted">Không có tài khoản nào.</p>';
}
async function admDo(a, key) {
  const x = admRows.find(r => r.key === key); if (!x) return;
  let body;
  if (a === 'grant') {
    const n = Math.floor(+prompt(`Tặng bao nhiêu xu cho ${x.name}?`, '100'));
    if (!(n >= 1 && n <= 1000000)) return toast('Số xu cần từ 1 đến 1.000.000.');
    body = { action: 'grant', key, amount: n };
  } else if (a === 'lock') body = { action: 'lock', key, locked: !x.locked };
  else {
    const t = prompt(`Xóa hẳn tài khoản "${x.name}"? Không khôi phục được.\nGõ lại đúng tên để xóa:`);
    if (t == null) return;
    if (normKey(t) !== key) return toast('Tên chưa khớp, chưa xóa.');
    body = { action: 'delete', key };
  }
  const r = await Cloud.admin(body);
  if (!r.ok) return toast(r.status === 404 ? 'Tài khoản này không còn nữa.' : 'Chưa làm được, thử lại sau nhé.');
  toast(a === 'grant' ? `🪙 Đã tặng ${body.amount} xu cho ${x.name}.` : a === 'del' ? `🗑️ Đã xóa tài khoản ${x.name}.` : body.locked ? `🔒 Đã khóa ${x.name}.` : `🔓 Đã mở khóa ${x.name}.`);
  await loadAdmin();
}
$('admQ').oninput = renderAdmin; $('admReload').onclick = loadAdmin;
$('admList').onclick = e => { const b = e.target.closest('button[data-a]'); if (b) { sClick(); admDo(b.dataset.a, b.dataset.k); } };
