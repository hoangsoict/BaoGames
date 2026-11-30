/* ---------- Thú cưng tự làm hành động ngẫu nhiên (trang chủ và chuồng thú) ----------
   Mỗi hành động: id (lớp CSS pact-<id> trong pets.css), ms, say: lời/tiếng kêu ('sound' = tiếng kêu của loài),
   emo: biểu tượng bay lên ('food' = món ăn của loài, 'skill' = biểu tượng chiêu). Thêm hành động: 1 dòng ở đây + CSS. */
const PET_ACTS = [
  { id: 'wag', ms: 2600, say: 'sound', emo: ['💛'] },
  { id: 'sleep', ms: 5600, emo: ['💤', '💤', '💤'] },
  { id: 'jump', ms: 1900, say: 'sound', emo: ['✨'] },
  { id: 'eat', ms: 3600, emo: ['food', 'food', '😋'] },
  { id: 'chase', ms: 4400, emo: ['🦋', '🦋'] },
  { id: 'roll', ms: 2200, emo: ['💫'] },
  { id: 'sneeze', ms: 2300, say: 'Hắt xì!', emo: ['💨'] },
  { id: 'scratch', ms: 2600, emo: ['〰️'] },
  { id: 'sing', ms: 3600, say: 'sound', emo: ['🎵', '🎶', '🎵'] },
  { id: 'show', ms: 3000, say: 'skill', emo: ['skill', 'skill'] },
  { id: 'look', ms: 3200, emo: ['❓'] },
  { id: 'cuddle', ms: 3600, home: 1, say: 'Thương bạn! 💕', emo: ['💕', '💖', '💗'] },
];
let petActT = null, petActLast = null;
// Thú đang hiện: ở trang chủ (.homepet) hoặc chuồng thú (.petbig)
function petStage() {
  if (!me || !me.pets.active || document.hidden) return null;
  if ($('home').classList.contains('active')) return { el: document.querySelector('#homeAvatar .homepet'), home: 1 };
  if ($('pets').classList.contains('active')) return { el: document.querySelector('#petActive .petbig') };
  return null;
}
function startPetActs(delay = 2500 + Math.random() * 3000) {
  clearTimeout(petActT);
  try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) { }
  petActT = setTimeout(nextPetAct, delay);
}
function nextPetAct(only) {
  const st = petStage();
  if (!st || !st.el || st.el.classList.contains('petted')) return startPetActs(3000);
  const list = PET_ACTS.filter(a => a.id !== petActLast && (!a.home || st.home) && (!only || only.includes(a.id)));
  const a = pick(list); petActLast = a.id; doPetAct(st.el, a);
  startPetActs(a.ms + 2000 + Math.random() * 4000);
}
function petWord(w, p) {
  const fl = PET_FLAVOR[p.sp] || ['♪', '🍪'];
  return w === 'sound' ? fl[0] : w === 'food' ? fl[1] : w === 'skill' ? (typeof SKILL_EMOJI !== 'undefined' && SKILL_EMOJI[p.skill.id]) || '✨' : w;
}
function doPetAct(el, a) {
  const p = PET_BY_ID[me.pets.active]; if (!el || !p) return;
  [...el.classList].filter(c => c.startsWith('pact-')).forEach(c => el.classList.remove(c));
  void el.offsetWidth; el.classList.add('pact-' + a.id, 'pacting');
  el.querySelectorAll('.petbub,.pfloat').forEach(x => x.remove());
  if (a.say) {
    const b = document.createElement('div'); b.className = 'petbub';
    b.textContent = a.say === 'skill' ? `${petWord('skill', p)} ${p.skill.name}!` : petWord(a.say, p);
    el.appendChild(b); setTimeout(() => b.remove(), Math.min(a.ms, 2200));
  }
  (a.emo || []).forEach((e, i) => setTimeout(() => {
    if (!el.isConnected) return;
    const d = document.createElement('div'); d.className = 'pfloat' + (a.id === 'chase' ? ' fly' : a.id === 'eat' && e !== '😋' ? ' food' : '');
    d.textContent = petWord(e, p); d.style.left = (a.id === 'eat' ? 50 : 25 + Math.random() * 50) + '%';
    el.appendChild(d); setTimeout(() => d.remove(), 1900);
  }, 150 + i * (a.ms - 700) / Math.max(1, a.emo.length)));
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('pact-' + a.id, 'pacting'), a.ms);
}
// Bấm vào thú: thú phản ứng ngay
function petTap(ev) { if (ev) ev.stopPropagation(); sClick(); clearTimeout(petActT); nextPetAct(['jump', 'wag', 'sing', 'roll', 'show']); }
