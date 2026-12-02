/* ---------- Tủ đồ ---------- */
const WTABS = [['char', '🧒', 'Nhân vật'], ['hair', '💇', 'Tóc'], ['top', '👕', 'Áo'], ['bottom', '👖', 'Quần, váy'], ['dress', '👗', 'Đầm'], ['shoes', '👟', 'Giày'], ['hat', '🎀', 'Mũ, nơ'], ['glasses', '🕶️', 'Kính'], ['neck', '📿', 'Vòng cổ'], ['hand', '🧸', 'Cầm tay'], ['back', '🦋', 'Sau lưng'], ['makeup', '💄', 'Trang điểm'], ['bg', '🖼️', 'Phông nền']];
const MAKEUP = [['blush', 'Má hồng'], ['lips', 'Son môi'], ['eyeshadow', 'Phấn mắt'], ['sticker', 'Hình dán mặt']];
const FACE_CATS = ['hair', 'hat', 'glasses', 'blush', 'lips', 'eyeshadow', 'sticker'];
let wTab = 'char', wCur = null;
// Bộ đồ sau khi mặc thêm món id (giống khi bấm vào ô)
function wearWith(outfit, id) { const o = equip(outfit, id), c = IT[id].cat; if (c === 'top' || c === 'bottom') delete o.dress; return o; }
// Chỉ số thay đổi bao nhiêu nếu mặc món id: "⚔️+3 ❤️−5"
function deltaHTML(id) {
  const on = me.outfit[IT[id].cat] === id;
  if (on) { const t = statText(itemStats(id)); return t ? `<em class="st">${t}</em>` : ''; }
  const n = calcStats(me, wearWith(me.outfit, id)), d = {};
  STAT_KEYS.forEach(k => { if (n[k] !== wCur[k]) d[k] = n[k] - wCur[k]; });
  const up = STAT_KEYS.filter(k => d[k] > 0), dn = STAT_KEYS.filter(k => d[k] < 0);
  const f = k => `${STAT_INFO[k][0]}${d[k] > 0 ? '+' : '−'}${Math.abs(d[k])}${STAT_INFO[k][2] || ''}`;
  return up.length || dn.length ? `<em class="st">${up.map(k => `<b class="up">${f(k)}</b>`).join(' ')} ${dn.map(k => `<b class="dn">${f(k)}</b>`).join(' ')}</em>` : '';
}
function renderStatPanel() {
  const s = wCur;
  const rows = STAT_KEYS.map(k => `<div><span>${STAT_INFO[k][0]} ${STAT_INFO[k][1]}</span><b>${s[k]}${STAT_INFO[k][2] || ''}${STAT_CAP[k] && s[k] >= STAT_CAP[k] ? ' <small>(tối đa)</small>' : ''}</b></div>`).join('');
  const sets = Object.entries(s.sets).filter(([, n]) => n >= 2).map(([id, n]) => {
    const set = SET_BY_ID[id], on = SET_TIERS[id].filter(t => n >= t.n);
    return `<p class="setfx">${set.icon} <b>${esc(set.name)}</b> (${n}/5): ${on.map(t => t.st ? statText(t.st) : `✨ ${t.name}`).join(' · ')}</p>`;
  }).join('');
  $('wStats').innerHTML = `<h3>💪 Chỉ số</h3><div class="stgrid">${rows}</div>${sets || '<p class="muted small">Mặc từ 2 mảnh cùng bộ để nhận thưởng bộ.</p>'}`;
}
function openWardrobe() { if (lockedGuard()) return; renderWardrobe(); show('wardrobe'); }
function tile(id) {
  const it = IT[id], owned = me.items.includes(id), on = me.outfit[it.cat] === id;
  const mode = FACE_CATS.includes(it.cat) ? 'face' : 'full';
  if (!owned) return `<div class="tile locked" style="--rc:${RAR[it.r].col}" title="Mở hộp quà để nhận"><div class="q">${it.set ? SET_BY_ID[it.set].icon : '❓'}</div><small>${it.set ? 'Mảnh ghép bộ' : RAR[it.r].n}</small></div>`;
  return `<button class="tile ${on ? 'on' : ''}" data-id="${id}" style="--rc:${RAR[it.r].col}"><div class="thumb ${mode}">${avatarSVG(previewWith(me.outfit, id), mode)}</div><small>${esc(it.name)}</small>${deltaHTML(id)}${on ? '<i class="tick">✔</i>' : ''}</button>`;
}
function renderWardrobe() {
  $('wAvatar').innerHTML = avatarSVG(me.outfit);
  wCur = calcStats(me); renderStatPanel();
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
    sClick(); checkSetFx(); save(); renderWardrobe(); renderHeader();
  });
}
