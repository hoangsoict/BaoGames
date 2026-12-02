/* ===================== HỘP QUÀ ===================== */
function rollRarity(odds) { let x = Math.random(), acc = 0; for (const k of ['c', 'r', 'e', 'l']) { acc += odds[k]; if (x < acc) return k; } return 'r'; }
// acc.items: mảng id đã sở hữu; acc.frags: {setId:[itemId]}; acc.sets: [setId]
function rollOne(acc, box) {
  const inc = SETS.filter(s => !acc.sets.includes(s.id));
  if (inc.length && Math.random() < box.frag) {
    const s = pick(inc), have = acc.frags[s.id] || [], all = s.items.map(i => i[0]);
    const miss = all.filter(p => !have.includes(p));
    const id = miss.length && Math.random() < .75 ? pick(miss) : pick(all);
    return { type: 'frag', set: s.id, id, dup: have.includes(id) };
  }
  const r = rollRarity(box.odds);
  const pool = DROP_POOL.filter(x => x.r === r), un = pool.filter(x => !acc.items.includes(x.id));
  if (!un.length) {
    const any = DROP_POOL.filter(x => box.odds[x.r] > 0 && !acc.items.includes(x.id));
    if (any.length && Math.random() < .8) { const x = pick(any); return { type: 'item', id: x.id, dup: false }; }
  }
  const x = un.length && Math.random() < .8 ? pick(un) : pick(pool.length ? pool : DROP_POOL);
  return { type: 'item', id: x.id, dup: acc.items.includes(x.id) };
}
// Áp dụng kết quả, trả về danh sách sự kiện để hiển thị
function openBox(acc, box) {
  acc.coins -= box.cost; const out = [];
  for (let i = 0; i < box.rolls; i++) {
    const r = rollOne(acc, box);
    if (r.dup) { acc.coins += box.refund; r.refund = box.refund; }
    else if (r.type === 'item') acc.items.push(r.id);
    else {
      (acc.frags[r.set] = acc.frags[r.set] || []).push(r.id);
      if (!acc.items.includes(r.id)) acc.items.push(r.id); // có mảnh nào mặc được mảnh đó
      const s = SET_BY_ID[r.set];
      r.have = acc.frags[r.set].length; r.total = s.items.length;
      if (r.have === r.total) { acc.sets.push(s.id); s.items.forEach(([id]) => { if (!acc.items.includes(id)) acc.items.push(id); }); acc.coins += SET_BONUS; r.complete = true; }
    }
    out.push(r);
  }
  return out;
}

/* ---------- Hộp quà ---------- */
function openShop() { if (lockedGuard()) return; renderShop(); show('shop'); }
function renderShop() {
  $('shopCoins').textContent = coinText(me); renderEggs();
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
      return `<div class="prize" style="--rc:${RAR[it.r].col}"><div class="thumb ${mode}">${pv}</div><b>${esc(it.name)}</b><small style="color:${RAR[it.r].col}">${it.cat === 'char' ? 'Nhân vật · ' : ''}${RAR[it.r].n}</small>${tag}${!r.dup ? `<button class="mini" data-wear="${r.id}">👗 Mặc thử</button>` : ''}</div>`;
    }).join('');
    const done = res.filter(r => r.complete).map(r => SET_BY_ID[r.set]);
    modal(`<h2>${box.icon} Quà của bé!</h2><div class="prizes">${cards}</div>
      ${done.map(s => `<p class="earn">${s.icon} Bé đã mở khóa trọn bộ <b>${esc(s.name)}</b>! Mặc đủ cả bộ để mở hết sức mạnh ẩn nhé!</p>`).join('')}
      <div class="row center">${me.coins >= box.cost ? `<button class="btn gold" id="mMore">Mở tiếp (${box.cost} 🪙)</button>` : ''}<button class="btn" id="mWard">👗 Tủ đồ</button><button class="btn ghost" id="mClose">Đóng</button></div>`);
    $('modal').querySelectorAll('[data-wear]').forEach(b => b.onclick = () => { const id = b.dataset.wear, it = IT[id]; me.outfit = equip(Object.assign({}, me.outfit, { [it.cat]: undefined }), id); if (it.cat === 'top' || it.cat === 'bottom') delete me.outfit.dress; checkSetFx(); save(); renderHeader(); closeModal(); wTab = it.cat === 'blush' || it.cat === 'lips' || it.cat === 'eyeshadow' || it.cat === 'sticker' ? 'makeup' : it.cat; openWardrobe(); });
    if ($('mMore')) $('mMore').onclick = () => doOpen(box);
    $('mWard').onclick = () => { closeModal(); openWardrobe(); };
    $('mClose').onclick = () => { closeModal(); renderShop(); };
    renderShop();
  }, 1400);
}
