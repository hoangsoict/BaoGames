/* Gắn sự kiện cho các nút chung và khởi động game. Thêm nút mới cho màn hình nào thì gắn ở đây. */
/* ---------- Gắn sự kiện ---------- */
$('tabLogin').onclick = () => authTab('login');
$('tabReg').onclick = () => authTab('reg');
$('loginBox').onsubmit = doLogin;
$('regBox').onsubmit = doRegister;
document.querySelectorAll('[data-eye]').forEach(b => b.onclick = () => { const i = $(b.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password'; });
$('soundBtn').onclick = () => { soundOn = !soundOn; try { localStorage.setItem('bvht_sound', soundOn ? '1' : '0'); } catch (e) { } renderHeader(); };
$('logoutBtn').onclick = logout;
$('homeBtn').onclick = () => { renderHome(); show('home'); };
$('btnWard').onclick = openWardrobe; $('btnSet').onclick = openSettings; $('btnLB').onclick = openLB;
document.querySelectorAll('[data-install]').forEach(b => b.onclick = showInstall); $('btnPets').onclick = openPets; $('btnAdv').onclick = openAdventure;
$('bBack').onclick = () => { if (!bt || bt.B.over || confirm('Bỏ chạy khỏi trận này? Xu và kinh nghiệm đã kiếm vẫn được giữ.')) openAdventure(); };
$('bSkill').onclick = useSkill; $('btnCol').onclick = openCollection;
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { renderHome(); show('home'); });
$('gameBack').onclick = () => { renderHome(); show('home'); };
$('coinPill').onclick = () => me && openShop();
$('adminPill').onclick = () => me && openSettings();
// Gõ thêm #admin vào địa chỉ khi trang đang mở: hỏi PIN ngay (bản Vercel / serve.js). Bản claude.ai: chủ artifact tự có quyền.
addEventListener('hashchange', () => { if (location.hash === '#admin' && Store.mode === 'server') LB.askPin(); });
document.addEventListener('keydown', e => {
  if (!$('game').classList.contains('active') || $('overlay').classList.contains('show')) return;
  const n = +e.key, btns = [...$('choices').children];
  if (n >= 1 && n <= btns.length && !btns[n - 1].disabled) btns[n - 1].click();
});

(async () => {
  const cur = getCur();
  if (cur) document.body.classList.add('booting'); // đang vào lại: hiện màn hình chờ, không hiện form đăng nhập
  renderAuth(); authTab('login'); show('auth');
  await Store.init(cur);
  document.body.classList.remove('booting');
  if (!me && cur && Store.cache[cur]) login(Store.cache[cur]);
  else if (!me) { renderAuth(); authTab(Store.list().length ? 'login' : 'reg'); }
})();
