/* ---------- Bộ sưu tập ---------- */
// Các mức thưởng 2/3/4/5 món. Mức hiệu ứng chưa từng mặc tới hiện ❓ Bí ẩn.
function setTiersHTML(s) {
  const n = setCounts(me.outfit)[s.id] || 0;
  return `<div class="tiers">${SET_TIERS[s.id].map(t => {
    const on = n >= t.n, seen = !t.fx || me.fxSeen.includes(s.id + ':' + t.fx);
    const txt = !seen ? '❓ Bí ẩn: mặc đủ để khám phá' : t.st ? statText(t.st) : `✨ <b>${t.name}</b>: ${t.desc}`;
    return `<div class="tier ${on ? 'on' : ''}"><i>${t.n} món</i><span>${txt}</span></div>`;
  }).join('')}</div>`;
}
// Gọi sau khi đổi đồ: lần đầu đạt mức hiệu ứng ẩn thì báo mở khóa
function checkSetFx() {
  const c = setCounts(me.outfit);
  for (const id in c) SET_TIERS[id].forEach(t => {
    const key = id + ':' + t.fx;
    if (t.fx && c[id] >= t.n && !me.fxSeen.includes(key)) {
      me.fxSeen.push(key); confetti(160); sFan();
      toast(`${SET_BY_ID[id].icon} Mở khóa sức mạnh ẩn: ${t.name}!`);
    }
  });
}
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
      ${setTiersHTML(s)}
      ${have.length ? `<button class="btn" data-wearset="${s.id}">✨ ${done ? 'Mặc cả bộ' : 'Mặc các mảnh đã có'}</button>` : ''}${done ? '' : `<p class="muted">Mở hộp quà để tìm các mảnh còn thiếu. Đủ ${s.items.length} mảnh nhận thêm ${SET_BONUS} 🪙.</p>`}</div></div>`;
  }).join('');
  $('sets').querySelectorAll('[data-wearset]').forEach(b => b.onclick = () => {
    if (lockedGuard()) return;
    const s = SET_BY_ID[b.dataset.wearset], have = me.frags[s.id] || [];
    s.items.forEach(([id]) => { if (have.includes(id)) me.outfit[IT[id].cat] = id; });
    if (s.items.some(([id]) => have.includes(id) && ['top', 'bottom'].includes(IT[id].cat))) delete me.outfit.dress;
    checkSetFx();
    save(); renderHeader(); sFan(); confetti(120); toast(`${s.icon} Đã mặc bộ ${s.name}!`); renderCollection();
  });
  const chars = CHARS.map(c => { const got = me.items.includes(c.id); return `<div class="piece big ${got ? 'got' : ''}" style="--rc:${RAR[c.r].col}">${got ? `<div class="thumb face">${avatarSVG(Object.assign({}, me.outfit, { char: c.id, hair: undefined, hat: undefined, glasses: undefined }), 'face')}</div>` : '❓'}<small>${got ? esc(c.name) : RAR[c.r].n}</small></div>`; }).join('');
  $('charGallery').innerHTML = chars;
}
