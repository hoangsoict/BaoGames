/* ---------- Phiêu lưu đánh quái: chọn trận, đánh, phần thưởng. Luật trận nằm ở battle/engine.js ---------- */
// acc.adv = { topicId: số quái đã thắng lần đầu (0–4) }
let bt = null;
const topicOf = (g, k) => GRADES[g].topics.find(t => t[0] === k);
const monName = (k, tier, g) => `${MON_TIERS[tier].name} ${topicOf(g, k)[2]}`;
const monColor = (g, k) => MON_COLORS[GRADES[g].topics.findIndex(t => t[0] === k) % MON_COLORS.length];
function openAdventure() { if (lockedGuard()) return; $('battle').classList.remove('fighting'); renderAdventure(); show('battle'); }
function renderAdventure() {
  const g = me.playGrade, st = calcStats(me), bosses = Object.values(me.adv).filter(n => n >= 4).length;
  $('advStats').innerHTML = STAT_KEYS.map(k => `<span>${STAT_INFO[k][0]} ${st[k]}${STAT_INFO[k][2] || ''}</span>`).join('') + `<span>👑 Trùm đã hạ: ${bosses}</span>`;
  $('advTopics').innerHTML = GRADES[g].topics.map(([k, ic, n]) => {
    const w = me.adv[k] || 0;
    return `<button class="mode" data-k="${k}" style="background:${monColor(g, k)}"><span class="ic">${ic}</span>${n}<span class="advdots">${MON_TIERS.map((t, i) => `<i class="${i < w ? 'on' : ''}">${t.boss ? '👑' : '⭐'}</i>`).join('')}</span></button>`;
  }).join('');
  $('advTopics').querySelectorAll('.mode').forEach(b => b.onclick = () => { sClick(); pickMonster(b.dataset.k); });
}
function pickMonster(k) {
  const g = me.playGrade, w = me.adv[k] || 0, c = monColor(g, k), st = calcStats(me);
  modal(`<h2>${topicOf(g, k)[1]} ${esc(topicOf(g, k)[2])}</h2><p>Thắng quái trước để mở quái sau. Hạ Trùm có thể được 🥚 trứng!</p><div class="monlist">${MON_TIERS.map((t, i) => {
    const m = monStats(i, g, st), open = i <= w;
    return `<div class="moncard ${t.boss ? 'boss' : ''} ${open ? '' : 'lock'}">${monsterSVG(t.sp, c)}<b>${esc(monName(k, i, g))}</b><small>${t.n} · ❤️${m.hp} ⚔️${m.atk}</small>
      ${open ? `<button class="btn ${t.boss ? 'gold' : ''}" data-tier="${i}">${i < w ? '🔁 Đánh lại' : '⚔️ Đánh!'}</button>` : '<small>🔒</small>'}</div>`;
  }).join('')}</div><div class="row center"><button class="btn ghost" id="mClose">Đóng</button></div>`);
  $('modal').querySelectorAll('[data-tier]').forEach(b => b.onclick = () => { closeModal(); startBattle(k, +b.dataset.tier); });
  $('mClose').onclick = closeModal;
}
function startBattle(k, tier) {
  const g = me.playGrade, pet = me.pets.active && PET_BY_ID[me.pets.active];
  const st = calcStats(me);
  bt = { k, tier, g, earned: 0, B: newBattle(st, monStats(tier, g, st), pet && pet.skill) };
  $('battle').classList.add('fighting'); show('battle'); fitBattle();
  $('bTitle').textContent = `${MON_TIERS[tier].boss ? '👑 ' : ''}${MON_TIERS[tier].n}`;
  $('bAvatar').innerHTML = avatarSVG(Object.assign({}, me.outfit, { bg: undefined }));
  ['bAvatar', 'bMonPic'].forEach(id => $(id).classList.remove('dead', 'faint', 'frozen'));
  $('bPet').innerHTML = pet ? petSVG(pet.id, petLv(me, pet.id)) : '';
  $('bMonPic').innerHTML = monsterSVG(MON_TIERS[tier].sp, monColor(g, k));
  $('bMonName').textContent = monName(k, tier, g);
  $('bLog').textContent = `${monName(k, tier, g)} xuất hiện! Trả lời đúng để tấn công!`;
  renderBars(); nextBQ();
}
// Khung đánh vừa khít phần còn lại của màn hình (dưới thanh tiêu đề)
function fitBattle() {
  const el = $('advFight'); if (!$('battle').classList.contains('fighting')) return;
  const top = el.getBoundingClientRect().top + scrollY;
  el.style.height = Math.max(440, innerHeight - top - 10) + 'px';
}
addEventListener('resize', fitBattle);
function renderBars() {
  const B = bt.B, pct = (a, b) => Math.max(0, a / b * 100) + '%';
  $('bHp').style.width = pct(B.hp, B.maxHp); $('bHpT').textContent = `❤️ ${B.hp}/${B.maxHp}`;
  $('bMp').style.width = pct(B.mp, B.mpMax); $('bMpT').textContent = `💧 ${B.mp}/${B.mpMax}`;
  $('bMonHp').style.width = pct(B.mon.hp, B.mon.maxHp); $('bMonHpT').textContent = `❤️ ${B.mon.hp}/${B.mon.maxHp}`;
  const s = B.skill, sk = $('bSkill');
  sk.style.display = s ? '' : 'none';
  if (s) { sk.textContent = `💧 ${s.name} (${s.mp})`; sk.disabled = B.mp < s.mp || !!B.over || bt.locked; sk.classList.toggle('ghost', sk.disabled); sk.title = s.desc; }
}
function nextBQ() {
  const q = bt.q = GEN[bt.k](MON_TIERS[bt.tier].d); bt.locked = false; bt.t0 = Date.now();
  $('bText').textContent = q.q; $('bVisual').innerHTML = q.vis || ''; $('bBig').innerHTML = q.big || '';
  $('bBig').classList.toggle('long', (q.big || '').replace(/<[^>]+>/g, '').length > 16); $('bHint').textContent = '';
  const box = $('bChoices'); box.className = 'choices' + (q.cols === 3 ? ' three' : '') + (q.ch.some(c => c.length > 8) ? ' text' : ''); box.innerHTML = '';
  q.ch.forEach(c => { const b = document.createElement('button'); b.className = 'choice'; b.textContent = c; b.onclick = () => bAnswer(b, c); box.appendChild(b); });
  if (bt.B.parrot && bt.B.wrong > 0) { bt.B.parrot = 0; dropWrong(2); $('bLog').textContent = '🦜 Vẹt mách nhỏ: bỏ bớt 2 đáp án sai!'; }
  renderBars();
}
function dropWrong(n) { [...$('bChoices').children].filter(b => b.textContent !== bt.q.ans && !b.classList.contains('gone')).sort(() => Math.random() - .5).slice(0, n).forEach(b => b.classList.add('gone')); }
/* ---------- Hoạt hình: mỗi sự kiện diễn lần lượt, trả về tổng thời gian (ms) ---------- */
function pop(el, txt, cls = '') { const d = document.createElement('div'); d.className = 'dmgpop ' + cls; d.textContent = txt; el.appendChild(d); setTimeout(() => d.remove(), 1000); }
function animOnce(el, cls, ms) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); if (ms) setTimeout(() => el.classList.remove(cls), ms); }
function addFx(el, cls, txt, ms = 800) { const d = document.createElement('div'); d.className = cls; d.textContent = txt; el.appendChild(d); setTimeout(() => d.remove(), ms); }
function centerIn(el) { const a = $('arena').getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - a.left + r.width / 2, r.top - a.top + r.height / 2]; }
// Vật bay từ from tới to (kiếm, lửa, sét...)
function fly(from, to, emoji, ms = 320, big) {
  const d = document.createElement('div'); d.className = 'proj' + (big ? ' big' : ''); d.textContent = emoji; $('arena').appendChild(d);
  const [x1, y1] = centerIn(from), [x2, y2] = centerIn(to);
  if (d.animate) d.animate([{ transform: `translate(${x1}px,${y1}px) scale(.5) rotate(0)` }, { transform: `translate(${x2}px,${y2}px) scale(1.2) rotate(${x2 > x1 ? 360 : -360}deg)` }], { duration: ms, easing: 'ease-in' });
  setTimeout(() => d.remove(), ms);
}
const HIT_NAME = { bolt: '⚡ Tia chớp', blizzard: '❄️ Bão tuyết', burn: '🔥 Lửa cháy', counter: '🥷 Phản đòn' };
const HIT_EMOJI = { atk: '⚔️', bolt: '⚡', blizzard: '❄️', burn: '🔥', counter: '🥷' };
const SKILL_EMOJI = { bark: '💢', scratch: '🐾', peck: '🌾', tongue: '👅', stash: '🪙', bubble: '🫧', firetail: '🔥', cloudhop: '☁️', owleye: '👁️', howl: '🌙', rainbow: '🌈', jadeshell: '💎', dragonbreath: '🔥', rebirthfire: '🔥', miracle: '✨' };
const POW = ['BỐP!', 'CHÁT!', 'BỤP!', 'HỰ!'];
function playEvents(ev) {
  const av = $('bAvatar'), pet = $('bPet'), mon = $('bMonPic'), meBox = $('bMe'), monBox = $('bMon'), msg = [];
  let t = 0, skillE = null;
  const at = (ms, f) => setTimeout(f, ms);
  ev.forEach(e => {
    if (e.t === 'skill') { skillE = SKILL_EMOJI[bt.B.skill.id] || '✨'; msg.push(`🐾 ${e.name}!`); at(t, () => { animOnce(pet, 'petjump', 500); addFx(meBox, 'fx', skillE); }); t += 350; }
    else if (e.t === 'hit') {
      const bySkill = e.kind === 'skill', emoji = bySkill ? skillE : HIT_EMOJI[e.kind] || '⚔️';
      msg.push(HIT_NAME[e.kind] ? `${HIT_NAME[e.kind]} -${e.dmg}` : e.crit ? `💥 Chí mạng! -${e.dmg}` : `${bySkill ? '🐾' : '⚔️'} -${e.dmg}`);
      at(t, () => {
        if (!bySkill && e.kind !== 'burn' && e.kind !== 'blizzard' && e.kind !== 'bolt') animOnce(av, 'lunge', 420);
        fly(bySkill ? pet : av, mon, emoji, 300, e.crit || bySkill);
      });
      at(t + 300, () => { animOnce(mon, 'hurt', 450); pop(monBox, `-${e.dmg}`, e.crit ? 'crit' : ''); addFx(monBox, 'burst' + (e.crit ? ' crit' : ''), e.crit ? 'CHÍ MẠNG!' : pick(POW), 700); sGood(); renderBars(); });
      t += 560;
    }
    else if (e.t === 'hurt') {
      msg.push(e.heavy ? `👑 Đòn trùm cực mạnh! -${e.dmg} ❤️` : `Quái đánh bé -${e.dmg} ❤️`);
      at(t, () => { animOnce(mon, 'mlunge', 450); fly(mon, av, e.heavy ? '🔥' : '💢', 300, e.heavy); });
      at(t + 300, () => { animOnce(av, 'phurt', 450); pop(meBox, `-${e.dmg}`); addFx(meBox, 'burst ow', e.heavy ? 'ÁI DA!!' : 'ÁI!', 700); sBad(); renderBars(); });
      t += 620;
    }
    else if (e.t === 'dodge') { msg.push('🌀 Bé né được đòn!'); at(t, () => { animOnce(mon, 'mlunge', 450); animOnce(av, 'dodge', 500); pop(meBox, 'NÉ!', 'good'); }); t += 520; }
    else if (e.t === 'block') { msg.push('🛡️ Chặn được đòn!'); at(t, () => { animOnce(mon, 'mlunge', 450); addFx(meBox, 'fx', '🛡️'); }); t += 520; }
    else if (e.t === 'freeze') { msg.push('❄️ Quái bị đóng băng!'); at(t, () => { mon.classList.add('frozen'); addFx(monBox, 'fx', '❄️'); setTimeout(() => mon.classList.remove('frozen'), 1400); }); t += 500; }
    else if (e.t === 'skip') { msg.push('👅 Quái bị dính lưỡi, mất lượt!'); at(t, () => { animOnce(mon, 'dizzy', 600); addFx(monBox, 'fx', '💫'); }); t += 500; }
    else if (e.t === 'mp') {
      msg.push(e.low ? `😤 Máu thấp, bé nổi giận! +${e.n} 💧` : `+${e.n} 💧`);
      at(t, () => { pop(meBox, `+${e.n} 💧`, 'mp'); if (e.low) { animOnce(av, 'glowup', 800); addFx(meBox, 'burst mp', 'NỔI GIẬN!', 800); } renderBars(); });
      t += e.low ? 600 : 150;
    }
    else if (e.t === 'heal') { msg.push(`💚 Hồi ${e.n} máu`); at(t, () => { animOnce(av, 'healglow', 600); pop(meBox, `+${e.n}`, 'good'); addFx(meBox, 'fx', '💚'); renderBars(); }); t += 350; }
    else if (e.t === 'revive') { msg.push('✨ Bé được hồi sinh!'); at(t, () => { animOnce(av, 'glowup', 800); addFx(meBox, 'fx', '✨'); renderBars(); }); t += 700; }
    else if (e.t === 'win') { msg.push('🎉 Thắng rồi!'); at(t, () => { mon.classList.add('dead'); addFx(monBox, 'fx', '💥', 900); confetti(100); }); t += 900; }
    else if (e.t === 'lose') { msg.push('💫 Bé hết máu rồi...'); at(t, () => av.classList.add('faint')); t += 900; }
    else if (e.t === 'hint') { msg.push('🦉 Bỏ bớt 2 đáp án sai'); at(t, () => dropWrong(2)); }
    else {
      const m = { shield: '🛡️ Có khiên bảo vệ', stun: '👅 Quái sẽ mất lượt tới', coins: '🪙 Xu thưởng tăng!' }[e.t];
      if (m) msg.push(m);
      at(t, () => addFx(e.t === 'stun' ? monBox : meBox, 'fx', { shield: e.kind === 'reduce' ? '💎' : e.kind === 'dodge' ? '☁️' : '🛡️', stun: '👅', coins: '🪙' }[e.t] || '✨'));
      t += 300;
    }
  });
  $('bLog').textContent = msg.filter(Boolean).join(' · ');
  at(t, renderBars);
  return t;
}
function bAnswer(btn, val) {
  if (bt.locked) return; bt.locked = true;
  const q = bt.q, B = bt.B;
  if (val === q.ans) {
    btn.classList.add('right'); sGood();
    const pts = LEVELS[MON_TIERS[bt.tier].d - 1].pts, lv0 = lvlOf(me);
    me.stats.correct++; me.stats.weekCorrect++; gainPetExp(1); addCoins(pts); bt.earned += pts;
    if (lvlOf(me) > lv0) setTimeout(() => { confetti(160); toast(`⭐ Bé lên cấp ${lvlOf(me)}!`); }, 600);
    const ms = playEvents(battleCorrect(B, (Date.now() - bt.t0) / 1000 <= FAST_SECONDS)); save(); renderHeader();
    setTimeout(() => B.over ? endBattle() : nextBQ(), Math.max(1000, ms + 400));
  } else {
    btn.classList.add('wrong'); sBad();
    [...$('bChoices').children].forEach(b => { if (b.textContent === q.ans) b.classList.add('right'); });
    $('bHint').textContent = `Đáp án là ${q.ans}. 💡 ${q.hint}`;
    const ms = playEvents(battleWrong(B)); save();
    setTimeout(() => B.over ? endBattle() : nextBQ(), Math.max(2600, ms + 1200));
  }
}
function useSkill() {
  if (!bt || bt.locked) return;
  const ev = battleSkill(bt.B); if (!ev.length) return;
  sFan(); bt.locked = true; const ms = playEvents(ev);
  setTimeout(() => { if (bt.B.over) endBattle(); else { bt.locked = false; renderBars(); } }, ms + 300);
}
function freeBox() { const box = Object.assign({}, BOXES[0], { cost: 0 }); return openBox(me, box).map(r => `${BOXES[0].icon} ${IT[r.id].name}${r.dup ? ` (trùng, +${r.refund} 🪙)` : ''}`); }
function endBattle() {
  const B = bt.B, win = B.over === 'win', t = MON_TIERS[bt.tier], prizes = [];
  let coins = 0;
  if (win) {
    coins = battleCoins(B, bt.tier) + (B.coinMul > 1 ? bt.earned * (B.coinMul - 1) : 0); addCoins(coins);
    const first = bt.tier >= (me.adv[bt.k] || 0);
    if (first) me.adv[bt.k] = bt.tier + 1;
    if (first && t.boss) prizes.push(...freeBox());
    if (t.boss && Math.random() < battleEggChance(B)) { const r = hatchEgg(me, Object.assign({}, EGGS[0], { cost: 0 })); prizes.push(`🥚 Trứng nở ra ${PET_BY_ID[r.id].name}${r.dup ? ' (trùng, +1 🍬)' : '!'}`); }
    if (B.has('honor') && B.wrong === 0) prizes.push(...freeBox());
    sFan(); confetti(t.boss ? 300 : 180);
  } else sBad();
  me.stats.battles = (me.stats.battles || 0) + 1; save(); LB.sync(true); renderHeader();
  modal(`<div class="big">${win ? (t.boss ? '👑' : '🏆') : '💫'}</div><h2>${win ? 'Chiến thắng!' : 'Thua mất rồi...'}</h2>
    <p>Đúng <b>${B.correct}</b> câu · Sai <b>${B.wrong}</b> câu</p>
    <p class="earn">Kiếm được <b>${bt.earned + coins} 🪙</b>${win ? ` (thưởng thắng trận +${coins})` : ''}</p>
    ${prizes.map(p => `<p class="earn">🎁 ${esc(p)}</p>`).join('')}
    <p>${win ? 'Bé giỏi quá! Thử quái tiếp theo nhé!' : 'Không sao! Xu và kinh nghiệm vẫn được giữ. Luyện thêm hoặc mặc đồ mạnh hơn rồi đánh lại nhé 💪'}</p>
    <div class="row center"><button class="btn" id="mAgain">🔁 Đánh lại</button>${win && bt.tier < 3 ? '<button class="btn gold" id="mNext">⚔️ Quái tiếp</button>' : ''}<button class="btn ghost" id="mAdv">🗺️ Chọn trận</button></div>`);
  $('mAgain').onclick = () => { closeModal(); startBattle(bt.k, bt.tier); };
  if ($('mNext')) $('mNext').onclick = () => { closeModal(); startBattle(bt.k, bt.tier + 1); };
  $('mAdv').onclick = () => { closeModal(); openAdventure(); };
}
