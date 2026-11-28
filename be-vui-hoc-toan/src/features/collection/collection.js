/* ---------- Bộ sưu tập ---------- */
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
      ${done ? `<button class="btn" data-wearset="${s.id}">✨ Mặc cả bộ</button>` : `<p class="muted">Mở hộp quà để tìm các mảnh còn thiếu. Đủ ${s.items.length} mảnh sẽ mặc được cả bộ và nhận thêm ${SET_BONUS} 🪙.</p>`}</div></div>`;
  }).join('');
  $('sets').querySelectorAll('[data-wearset]').forEach(b => b.onclick = () => {
    const s = SET_BY_ID[b.dataset.wearset]; s.items.forEach(([id]) => { me.outfit[IT[id].cat] = id; });
    if (s.items.some(([id]) => ['top', 'bottom'].includes(IT[id].cat))) delete me.outfit.dress;
    save(); renderHeader(); sFan(); confetti(120); toast(`${s.icon} Đã mặc bộ ${s.name}!`); renderCollection();
  });
  const chars = CHARS.map(c => { const got = me.items.includes(c.id); return `<div class="piece big ${got ? 'got' : ''}" style="--rc:${RAR[c.r].col}">${got ? `<div class="thumb face">${avatarSVG(Object.assign({}, me.outfit, { char: c.id, hair: undefined, hat: undefined, glasses: undefined }), 'face')}</div>` : '❓'}<small>${got ? esc(c.name) : RAR[c.r].n}</small></div>`; }).join('');
  $('charGallery').innerHTML = chars;
}
