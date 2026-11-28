/* Sổ đăng ký mọi món đồ (IT) + quy tắc mặc đồ. Không sửa ở đây khi chỉ thêm đồ: thêm vào content/. */
const IT = {};
CHARS.forEach(c => IT[c.id] = Object.assign({ cat: 'char' }, c));
ITEM_DEFS.forEach(([id, name, cat, r, t, c, x]) => IT[id] = { id, name, cat, r, t, c, x });
SETS.forEach(s => s.items.forEach(([id, name, cat, t, c, x]) => IT[id] = { id, name, cat, r: SET_RARITY, t, c, x, set: s.id }));
const SET_BY_ID = Object.fromEntries(SETS.map(s => [s.id, s]));
const STARTER = Object.values(IT).filter(i => i.r === 's').map(i => i.id);
const DROP_POOL = Object.values(IT).filter(i => i.r !== 's' && !i.set);
const RAR = { s: { n: 'Khởi đầu', col: '#8d99ae' }, c: { n: 'Thường', col: '#6c757d' }, r: { n: 'Hiếm', col: '#3a86ff' }, e: { n: 'Sử thi', col: '#9b5de5' }, l: { n: 'Huyền thoại', col: '#f4a100' } };
const SLOTS = ['char', 'hair', 'hat', 'glasses', 'top', 'bottom', 'dress', 'shoes', 'neck', 'hand', 'back', 'blush', 'lips', 'eyeshadow', 'sticker', 'bg'];
const REQUIRED = ['char', 'top', 'bottom', 'shoes', 'bg'];

/* Khi chọn đồ mới: cập nhật outfit hợp lệ */
function equip(outfit, id) {
  const it = IT[id]; const o = Object.assign({}, outfit); const slot = it.cat;
  if (o[slot] === id && !REQUIRED.includes(slot)) { delete o[slot]; return o; } // bấm lại để tháo
  o[slot] = id;
  return o;
}
// Mặc thử: dùng cho hình thu nhỏ
function previewWith(outfit, id) {
  const it = IT[id]; const o = Object.assign({}, outfit, { [it.cat]: id });
  if (it.cat === 'top' || it.cat === 'bottom') delete o.dress;
  return o;
}
