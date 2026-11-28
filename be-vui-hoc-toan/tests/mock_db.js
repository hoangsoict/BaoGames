// Kho dữ liệu giả thay cho claude.use("db") / claude.use("user"), có sẵn vài người chơi khác.
// Đặt window.__readonly = true để giả lập người chỉ có quyền xem.
(() => {
  const store = {}; const subs = [];
  const mk = (path) => ({ id: path.split('/').pop(), exists: path in store, data: () => store[path], metadata: { fromCache: false, hasPendingWrites: false } });
  const notify = () => subs.forEach(([col, cb]) => cb(qsnap(col)));
  const qsnap = col => { const docs = Object.keys(store).filter(k => k.startsWith(col + '/') && k.split('/').length === col.split('/').length + 1).map(mk); return { docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false } }; };
  const docRef = path => ({ id: path.split('/').pop(), path, get: async () => mk(path), set: async d => { if (window.__readonly && !path.startsWith('data/')) throw { code: 'invalid_argument' }; store[path] = JSON.parse(JSON.stringify(d)); setTimeout(notify, 10); }, delete: async () => { delete store[path]; notify(); } });
  const colRef = path => ({ path, doc: id => docRef(path + '/' + id), get: async () => qsnap(path), onSnapshot: (cb, err) => { subs.push([path, cb]); setTimeout(() => cb(qsnap(path)), 50); return () => {}; } });
  const fake = n => ({ char: ['ch_cat', 'ch_panda', 'ch_mi', 'ch_dino', 'ch_fox'][n % 5], hair: 'hr_bob', top: 'tp_hood_p', bottom: 'bt_jeans', shoes: 'sh_red', bg: 'bg_park', hat: n === 1 ? 'ht_crown' : 'x<script>' });
  const wk = (() => { const d = new Date(), day = (d.getDay() + 6) % 7, m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day); return `${m.getFullYear()}-${m.getMonth() + 1}-${m.getDate()}`; })();
  store['leaderboard/u_other1'] = { players: { an: { name: 'An <b>xấu</b>', grade: 2, correct: 120, earned: 1800, sets: 2, items: 40, week: wk, weekCorrect: 35, outfit: fake(1) }, binh: { name: 'Bình', grade: 3, correct: 60, earned: 900, sets: 0, items: 20, week: wk, weekCorrect: 4, outfit: fake(2) } } };
  store['leaderboard/u_other2'] = { players: { chi: { name: 'Chi', grade: 2, correct: 300, earned: 4000, sets: 4, items: 70, week: 'old', weekCorrect: 90, outfit: fake(3) }, dung: { name: 'Dũng', grade: 1, correct: 15, earned: 200, sets: 0, items: 12, week: wk, weekCorrect: 2, outfit: fake(4) }, em: { name: 'Em', grade: 5, correct: 45, earned: 700, sets: 1, items: 25, week: wk, weekCorrect: 6, outfit: fake(5) } } };
  window.__store = store;
  window.claude = { use: async n => n === 'db' ? { doc: docRef, collection: colRef } : n === 'user' ? { id: async () => 'u_me', isOwner: async () => true, can: async () => true } : null };
})();
