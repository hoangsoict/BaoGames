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
