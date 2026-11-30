/* ---------- Tính chỉ số chiến đấu và cấp độ ---------- */
// Cấp từ kinh nghiệm: { lv, cur (exp trong cấp hiện tại), need (exp để lên cấp, 0 nếu tối đa) }
function levelInfo(exp) {
  let lv = 1, left = Math.max(0, exp || 0);
  while (lv < MAX_LEVEL && left >= LEVEL_EXP[lv - 1]) { left -= LEVEL_EXP[lv - 1]; lv++; }
  return { lv, cur: lv < MAX_LEVEL ? left : 0, need: lv < MAX_LEVEL ? LEVEL_EXP[lv - 1] : 0 };
}
// Chỉ số của một món đồ (theo ô và độ hiếm)
function itemStats(id) {
  const it = IT[id], t = it && SLOT_STATS[it.cat], out = {};
  if (!t) return out;
  for (const k in t) { const v = t[k][RAR_IDX[it.r]] || 0; if (v) out[k] = v; }
  return out;
}
// Các món thực sự đang có tác dụng: mặc đầm thì áo và quần không tính
function wornIds(outfit) {
  return SLOTS.filter(s => outfit[s] && IT[outfit[s]] && !(outfit.dress && (s === 'top' || s === 'bottom'))).map(s => outfit[s]);
}
// Số mảnh đang mặc của từng bộ: { setId: n }
function setCounts(outfit) {
  const c = {};
  wornIds(outfit).forEach(id => { const s = IT[id].set; if (s) c[s] = (c[s] || 0) + 1; });
  return c;
}
// Chỉ số thú cưng theo cấp (tăng đều từ cấp 1 tới cấp 20)
function petStats(id, exp) {
  const p = PET_BY_ID[id], g = p && PET_GROWTH[p.r], lv = levelInfo(exp).lv, out = {};
  if (!g) return out;
  for (const k in g) out[k] = Math.round(g[k][0] + (g[k][1] - g[k][0]) * (lv - 1) / (MAX_LEVEL - 1));
  return out;
}
// Tổng chỉ số: gốc + cấp + đồ + thưởng bộ + thú cưng đang dẫn theo. fx: các hiệu ứng đang bật.
function calcStats(acc, outfit) {
  outfit = outfit || acc.outfit || {};
  const s = Object.assign({}, BASE_STATS), add = o => { for (const k in o) s[k] = (s[k] || 0) + o[k]; };
  const lv = levelInfo(acc.stats ? acc.stats.correct : 0).lv - 1;
  for (const k in PER_LEVEL) s[k] += PER_LEVEL[k] * lv;
  wornIds(outfit).forEach(id => add(itemStats(id)));
  const counts = setCounts(outfit), fx = [];
  for (const id in counts) (SET_TIERS[id] || []).forEach(t => { if (counts[id] >= t.n) { if (t.st) add(t.st); if (t.fx) fx.push(t.fx); } });
  const pets = acc.pets, pid = pets && pets.active, pet = pid && PET_BY_ID[pid], own = pid && pets.owned[pid];
  if (pet && own) {
    add(petStats(pid, own.exp));
    if (pet.pas && pet.pas.st) add(pet.pas.st);
    if (pet.pas && pet.pas.fx) fx.push(pet.pas.fx);
    if (pet.pas && pet.pas.pct) for (const k in pet.pas.pct) s[k] = Math.round(s[k] * (1 + pet.pas.pct[k] / 100));
  }
  for (const k in STAT_CAP) s[k] = Math.min(s[k], STAT_CAP[k]);
  s.fx = fx; s.sets = counts;
  return s;
}
// Hiển thị chỉ số: "⚔️+4 💥+2%"
function statText(o, sign = true) {
  return STAT_KEYS.filter(k => o[k]).map(k => `${STAT_INFO[k][0]}${sign && o[k] > 0 ? '+' : ''}${o[k]}${STAT_INFO[k][2] || ''}`).join(' ');
}
