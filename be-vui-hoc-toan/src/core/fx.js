/* ---------- Âm thanh & hiệu ứng ---------- */
let ac, soundOn = true;
try { soundOn = localStorage.getItem('bvht_sound') !== '0'; } catch (e) { }
function tone(freqs, dur = 0.12, type = 'sine') {
  if (!soundOn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; const t = ac.currentTime + i * dur; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02); });
  } catch (e) { }
}
const sGood = () => tone([523, 659, 784, 1047], .1, 'triangle'), sBad = () => tone([300, 220], .16, 'sawtooth'), sFan = () => tone([523, 523, 784, 784, 880, 1047], .13, 'square'), sClick = () => tone([660], .06);
const cv = $('fx'), cx = cv.getContext('2d'); let parts = [], anim = null;
const resize = () => { cv.width = innerWidth; cv.height = innerHeight; }; addEventListener('resize', resize); resize();
function confetti(n = 80) {
  const cols = ['#ff7a59', '#ffd166', '#2ec27e', '#4cc9f0', '#9b5de5', '#ef476f'];
  for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2 + R(-80, 80), y: innerHeight / 2, vx: R(-9, 9), vy: R(-16, -6), r: R(5, 10), c: pick(cols), life: R(60, 110), rot: Math.random() * 6 });
  if (!anim) loop();
}
function loop() {
  cx.clearRect(0, 0, cv.width, cv.height); parts = parts.filter(p => p.life-- > 0);
  parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .45; p.rot += .2; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * .6); cx.restore(); });
  anim = parts.length ? requestAnimationFrame(loop) : (cx.clearRect(0, 0, cv.width, cv.height), null);
}
function floatText(fromEl, txt) {
  const r = fromEl.getBoundingClientRect(), t = $('coinPill').getBoundingClientRect();
  const s = document.createElement('div'); s.className = 'floater'; s.textContent = txt;
  s.style.left = (r.left + r.width / 2 - 30) + 'px'; s.style.top = r.top + 'px';
  s.style.setProperty('--dx', (t.left - r.left - r.width / 2 + 30) + 'px'); s.style.setProperty('--dy', (t.top - r.top) + 'px');
  document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
}
let toastT; function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); }

/* ---------- Hộp thoại ---------- */
function modal(html) { $('modal').innerHTML = html; $('overlay').classList.add('show'); }
function closeModal() { $('overlay').classList.remove('show'); }
