/* ---------- Thú cưng: chuồng thú, kinh nghiệm, nở trứng, chọn thú khởi đầu ---------- */
// acc.pets = { owned: { petId: { exp } }, active: petId, candy: số kẹo }
const petLv = (acc, id) => levelInfo((acc.pets.owned[id] || {}).exp || 0).lv;
function addPet(acc, id) { acc.pets.owned[id] = acc.pets.owned[id] || { exp: 0 }; if (!acc.pets.active) acc.pets.active = id; }
// Cộng kinh nghiệm cho thú đang dẫn theo; báo khi lên cấp hoặc đổi hình dạng
function gainPetExp(n) {
  const id = me && me.pets.active, own = id && me.pets.owned[id]; if (!own) return;
  if (calcStats(me).fx.includes('study')) n *= 1.5;
  const before = levelInfo(own.exp).lv; own.exp += n; const after = levelInfo(own.exp).lv;
  if (after > before) petLevelUp(id, before, after);
}
function petLevelUp(id, before, after) {
  const p = PET_BY_ID[id], fb = petForm(before), fa = petForm(after);
  setTimeout(() => { sGood(); confetti(fa > fb ? 160 : 60); toast(fa > fb ? `🌟 ${p.name} đã lớn thành dạng ${PET_FORMS[fa][1]}!` : `🐾 ${p.name} lên cấp ${after}!`); }, 300);
}
// Nở trứng: trả về { id, dup }
function hatchEgg(acc, egg) {
  acc.coins -= egg.cost;
  const r = rollRarity(egg.odds), pool = PETS.filter(p => p.r === r), un = pool.filter(p => !acc.pets.owned[p.id]);
  const p = un.length && Math.random() < .7 ? pick(un) : pick(pool), dup = !!acc.pets.owned[p.id];
  if (dup) acc.pets.candy++; else addPet(acc, p.id);
  return { id: p.id, dup };
}

/* ---------- Màn chuồng thú ---------- */
function openPets() { if (lockedGuard()) return; if (!me.pets.active) return petStarter(); renderPets(); show('pets'); }
function petInfoHTML(id) {
  const p = PET_BY_ID[id], own = me.pets.owned[id], L = levelInfo(own.exp), form = petForm(L.lv);
  return `<div class="petbig" title="Bấm vào bạn ấy nè!" onclick="petTap(event)">${petSVG(id, L.lv, { anim: 1 })}</div><h2 style="color:${RAR[p.r].col}">${esc(p.name)}</h2>
    <p class="muted">${RAR[p.r].n} · ${p.style === 'cute' ? '💗 Cute' : '😎 Ngầu'} · Dạng ${PET_FORMS[form][1]}</p>
    <p><b>Cấp ${L.lv}</b>${L.need ? ` · ${Math.floor(L.cur)}/${L.need} kinh nghiệm` : ' · Tối đa!'}</p><div class="bar"><i style="width:${L.need ? L.cur / L.need * 100 : 100}%"></i></div>
    <p class="petst">${statText(petStats(id, own.exp))}</p>
    <p class="petsk">💧 <b>${p.skill.name}</b> (${p.skill.mp}): ${p.skill.desc}</p>${p.pas ? `<p class="petsk">✨ Nội tại: ${p.pas.desc}</p>` : ''}`;
}
function renderPets() {
  const act = me.pets.active, cand = me.pets.candy;
  $('petActive').innerHTML = petInfoHTML(act) + (cand ? `<button class="btn gold" id="petFeed">🍬 Cho ăn kẹo (+${PET_CANDY_EXP} kinh nghiệm) · còn ${cand}</button>` : `<p class="muted small">Mỗi câu trả lời đúng cho thú đang dẫn theo 1 kinh nghiệm. Nở ra thú trùng sẽ được 🍬 kẹo.</p>`);
  startPetActs();
  $('petGrid').innerHTML = PETS.map(p => {
    const own = me.pets.owned[p.id], lv = own ? petLv(me, p.id) : 1;
    return own ? `<button class="tile petile ${p.id === act ? 'on' : ''}" data-pet="${p.id}" style="--rc:${RAR[p.r].col}"><div class="thumb face">${petSVG(p.id, lv)}</div><small>${esc(p.name)}</small><em class="st">Cấp ${lv}</em>${p.id === act ? '<i class="tick">✔</i>' : ''}</button>`
      : `<div class="tile locked petile" style="--rc:${RAR[p.r].col}"><div class="thumb face">${petSVG(p.id, 1, { silh: 1, still: 1 })}</div><small>${RAR[p.r].n}</small></div>`;
  }).join('');
  $('petGrid').querySelectorAll('[data-pet]').forEach(b => b.onclick = () => { me.pets.active = b.dataset.pet; sClick(); save(); renderPets(); });
  if ($('petFeed')) $('petFeed').onclick = () => {
    const own = me.pets.owned[act], before = levelInfo(own.exp).lv; me.pets.candy--; own.exp += PET_CANDY_EXP;
    const after = levelInfo(own.exp).lv; if (after > before) petLevelUp(act, before, after); else sGood();
    save(); renderPets();
  };
}
// Lần đầu: chọn 1 trong 3 thú khởi đầu
function petStarter() {
  modal(`<h2>🐾 Chọn bạn đồng hành!</h2><p>Bạn ấy sẽ lớn lên mỗi khi bé trả lời đúng.</p>
    <div class="prizes">${PET_STARTERS.map(id => `<button class="prize petpick" data-start="${id}" style="--rc:${RAR.s.col}"><div class="thumb face">${petSVG(id, 1)}</div><b>${esc(PET_BY_ID[id].name)}</b><small>💧 ${PET_BY_ID[id].skill.name}</small></button>`).join('')}</div>`);
  $('modal').querySelectorAll('[data-start]').forEach(b => b.onclick = () => {
    addPet(me, b.dataset.start); me.pets.active = b.dataset.start; save(); closeModal();
    sFan(); confetti(120); toast(`🐾 ${PET_BY_ID[b.dataset.start].name} đã về nhà với bé!`); renderHome(); openPets();
  });
}

/* ---------- Trứng trong cửa hàng ---------- */
function renderEggs() {
  $('eggs').innerHTML = EGGS.map(e => {
    const can = me.coins >= e.cost, odds = Object.entries(e.odds).filter(([, v]) => v > 0).map(([k, v]) => `<span style="color:${RAR[k].col}">${RAR[k].n} ${Math.round(v * 100)}%</span>`).join(' · ');
    return `<div class="boxcard" style="--bc:${e.color}"><div class="boxic">${e.icon}</div><h3>${e.name}</h3><p>Nở ra 1 thú cưng · trùng thì được 🍬</p><p class="odds">${odds}</p>
      <button class="btn ${can ? 'gold' : 'ghost'}" data-egg="${e.id}" ${can ? '' : 'disabled'}>${e.cost} 🪙 ${can ? '· Ấp!' : ''}</button>${can ? '' : `<small class="muted">Cần thêm ${e.cost - me.coins} 🪙</small>`}</div>`;
  }).join('');
  $('eggs').querySelectorAll('[data-egg]').forEach(b => b.onclick = () => doHatch(EGGS.find(e => e.id === b.dataset.egg)));
}
function doHatch(egg) {
  if (me.coins < egg.cost) return;
  const r = hatchEgg(me, egg), p = PET_BY_ID[r.id]; save(); renderHeader();
  modal(`<div class="opening"><div class="boxbig shake">${egg.icon}</div><p>Trứng đang nứt...</p></div>`);
  tone([330, 392, 494, 587, 659, 784], .1, 'triangle');
  setTimeout(() => {
    sFan(); confetti(p.r === 'l' ? 300 : p.r === 'e' ? 200 : 120);
    modal(`<h2>${r.dup ? '🍬 Thú này bé đã có!' : '🎉 Thú cưng mới!'}</h2><div class="petbig hatch" style="--rc:${RAR[p.r].col}">${petSVG(p.id, 1)}</div>
      <h2 style="color:${RAR[p.r].col}">${esc(p.name)}</h2><p>${RAR[p.r].n} · ${p.style === 'cute' ? '💗 Cute' : '😎 Ngầu'}</p>
      <p>${r.dup ? `Bé nhận 1 🍬 kẹo (+${PET_CANDY_EXP} kinh nghiệm cho thú cưng).` : `💧 <b>${p.skill.name}</b>: ${p.skill.desc}`}</p>
      <div class="row center">${me.coins >= egg.cost ? `<button class="btn gold" id="mMore">Ấp tiếp (${egg.cost} 🪙)</button>` : ''}<button class="btn" id="mPets">🐾 Chuồng thú</button><button class="btn ghost" id="mClose">Đóng</button></div>`);
    if ($('mMore')) $('mMore').onclick = () => doHatch(egg);
    $('mPets').onclick = () => { closeModal(); openPets(); };
    $('mClose').onclick = () => { closeModal(); renderShop(); };
    renderShop();
  }, 1600);
}
