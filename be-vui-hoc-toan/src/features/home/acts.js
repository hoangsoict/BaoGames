/* ---------- Nhân vật ở trang chủ tự làm hành động ngẫu nhiên ----------
   Mỗi hành động: id (lớp CSS act-<id> trong home.css), ms thời gian, say: câu nói, emo: biểu tượng bay lên,
   need: 'pet' (chỉ khi có thú), go: bấm bong bóng thì làm gì. Thêm hành động mới: thêm 1 dòng ở đây + keyframes trong home.css. */
const HOME_ACTS = [
  { id: 'walk', ms: 4400, say: ['Đi dạo một vòng nào! 🚶', 'Tung tăng tung tăng~'] },
  { id: 'spin', ms: 2800, say: ['Xoay nè! 🌀', 'Nhìn mình xoay nè!'], emo: ['✨'] },
  { id: 'laugh', ms: 2800, say: ['Hihi! 😆', 'Vui quá đi!', 'Haha! 😄'], emo: ['😆', '✨', '💛'] },
  { id: 'pet', ms: 4200, need: 'pet', say: () => [`${PET_BY_ID[me.pets.active].name} ngoan quá! 💕`, 'Thương bạn nhất! 💖'], emo: ['💕', '💖', '❤️', '💗'], at: 'pet' },
  { id: 'sleep', ms: 5600, say: ['Oáp... buồn ngủ quá 😪', 'Zzz... 💤'], emo: ['💤', '💤', '💤'] },
  { id: 'study', ms: 3600, say: ['📚 Mình học toán nhé!', 'Làm vài câu toán nào! ✏️', 'Hôm nay học gì đây? 🤓'], emo: ['➕', '✖️', '📐', '🔢'], go: 'study' },
  { id: 'fight', ms: 3600, say: ['⚔️ Đi đánh quái thôi!', 'Quái ơi, chờ đó! 💪', 'Mình mạnh lắm nha! 🔥'], emo: ['⚔️', '💥', '🔥'], go: 'fight' },
  { id: 'wave', ms: 3000, say: () => [`Chào ${me.name}! 👋`, 'Xin chào! 👋'], emo: ['👋'] },
  { id: 'dance', ms: 4200, say: ['La la la 🎵', 'Nhảy cùng mình nào! 💃'], emo: ['🎵', '🎶', '🎵', '⭐'] },
  { id: 'think', ms: 3600, say: () => { const a = R(2, 9), b = R(2, 9); return [me.grade >= 2 ? `Hmm... ${a} × ${b} = ${a * b}! 🤔` : `Hmm... ${a} + ${b} = ${a + b}! 🤔`]; }, emo: ['💭', '❓'] },
];
let homeActT = null, homeActLast = null;
const homeActive = () => me && $('home').classList.contains('active') && !document.hidden;
function startHomeActs(delay = 1500 + Math.random() * 2000) {
  clearTimeout(homeActT);
  try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) { }
  homeActT = setTimeout(() => nextHomeAct(), delay);
}
function nextHomeAct(only) {
  if (!homeActive()) return startHomeActs(3000);
  const list = HOME_ACTS.filter(a => (!a.need || me.pets.active) && a.id !== homeActLast && (!only || only.includes(a.id)));
  const a = pick(list); homeActLast = a.id; doHomeAct(a);
  startHomeActs(a.ms + 2500 + Math.random() * 3500);
}
function doHomeAct(a) {
  const ch = $('homeChar'), box = $('homeAvatar'), pet = box.querySelector('.homepet'), bub = $('homeBubble'); if (!ch) return;
  ch.className = 'homechar'; void ch.offsetWidth; ch.classList.add('act-' + a.id);
  const says = typeof a.say === 'function' ? a.say() : a.say;
  bub.textContent = pick(says); bub.className = 'bubble show' + (a.go ? ' go' : ''); bub.dataset.go = a.go || '';
  if (a.at === 'pet' && pet) pet.classList.add('petted');
  (a.emo || []).forEach((e, i) => setTimeout(() => {
    if (!box.isConnected) return;
    const d = document.createElement('div'); d.className = 'floatemo'; d.textContent = e;
    d.style.left = (a.at === 'pet' ? 70 + Math.random() * 20 : 25 + Math.random() * 50) + '%';
    d.style.top = (a.at === 'pet' ? 62 : a.id === 'sleep' ? 18 : 30 + Math.random() * 20) + '%';
    box.appendChild(d); setTimeout(() => d.remove(), 1800);
  }, 250 + i * (a.ms - 800) / Math.max(1, a.emo.length)));
  clearTimeout(ch._t); ch._t = setTimeout(() => { ch.className = 'homechar'; bub.className = 'bubble'; if (pet) pet.classList.remove('petted'); }, a.ms);
}
// Bấm vào nhân vật: cười hoặc xoay. Bấm bong bóng "học"/"đánh quái": đi luôn.
function homeCharClick() { sClick(); clearTimeout(homeActT); nextHomeAct(['laugh', 'spin', 'dance', 'wave']); }
function homeBubbleClick() {
  const go = $('homeBubble').dataset.go;
  if (go === 'fight') openAdventure();
  else if (go === 'study') { $('topics').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('topics').classList.remove('glow'); void $('topics').offsetWidth; $('topics').classList.add('glow'); }
}
