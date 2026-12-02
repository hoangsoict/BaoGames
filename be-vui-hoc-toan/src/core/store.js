/* ---------- Lưu trữ: CHỈ lưu vào kho dữ liệu, không lưu tiến độ trên trình duyệt ----------
   mode: 'connecting' → 'cloud' (artifact claude.ai, claude.use('db')) | 'server' (Vercel + Supabase, xem cloud.js) | 'off' (không kết nối được: không cho vào chơi).
   Trình duyệt chỉ giữ "vé" đăng nhập của bản Vercel (cloud.js) và cài đặt âm thanh. */
const LEGACY_LS = 'beVuiHocToan_v2'; // bản cũ từng lưu tiến độ trên máy: chỉ đọc để đưa tài khoản lên máy chủ khi bé đăng nhập
const Store = {
  cache: {}, db: null, uid: null, mode: 'connecting', canWrite: true, timers: {}, writing: {}, pending: {}, dirty: new Set(), warned: false,
  ready() { return this.mode === 'cloud' || this.mode === 'server'; },
  async init(cur) {
    try { if (window.claude && window.claude.use) await this.initCloud(); else await this.initServer(cur); } catch (e) { this.db = null; }
    if (!this.ready()) this.mode = 'off';
  },
  async initCloud() {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const snap = await Promise.race([db.collection('data/users/' + id).get(), new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), 10000))]);
    this.db = db; this.uid = id; this.mode = 'cloud';
    snap.docs.forEach(d => { if (d.exists && d.id.startsWith('acc_')) this.cache[d.id.slice(4)] = JSON.parse(JSON.stringify(d.data())); });
    LB.start(db, id, user);
  },
  async initServer(cur) {
    if (!Cloud.prepare()) return;
    // tải song song mọi tài khoản đã đăng nhập trên máy; bé đang chơi (cur) có là vào ngay, không cần chờ ping hay các bạn khác
    const keys = Object.keys(Cloud.tokens), loads = keys.map(k => Cloud.load(k)), i = keys.indexOf(cur);
    const first = i >= 0 ? await loads[i] : null;
    if (first && first.ok) this.cache[cur] = first.data.acc;
    else if (!(await Cloud.ping())) return;
    Cloud.on = true; this.mode = 'server'; LB.startServer();
    Promise.all(loads).then(res => {
      res.forEach((r, j) => { const k = keys[j]; if (r.ok) { if (!(me && me.key === k)) this.cache[k] = r.data.acc; } else if (r.status === 401 || r.status === 404) Cloud.forget(k); });
      if (!me) renderAuth();
    });
  },
  legacy(key) { try { return (JSON.parse(localStorage.getItem(LEGACY_LS) || '{}') || {})[key] || null; } catch (e) { return null; } },
  dropLegacy(key) {
    try { const o = JSON.parse(localStorage.getItem(LEGACY_LS) || '{}') || {}; delete o[key]; Object.keys(o).length ? localStorage.setItem(LEGACY_LS, JSON.stringify(o)) : localStorage.removeItem(LEGACY_LS); } catch (e) { }
  },
  async pushServer(acc) {
    const r = await Cloud.save(acc);
    if (r.status === 0 || r.status >= 500) throw { code: 'unavailable' };
    if (r.status === 401) throw { code: 'revoked' }; // vé hết hạn: phải đăng nhập lại
    if (r.status === 404) throw { code: 'deleted' }; // chủ game đã xóa tài khoản
    if (r.status === 423) throw { code: 'locked' }; // chủ game đã khóa tài khoản
    if (r.status === 409) throw { code: 'unavailable' }; // máy chủ đang bận, thử lại
    if (r.data.bonus && me && me.key === acc.key) giveBonus(r.data.bonus);
    if (r.data.newer && !(me && me.key === acc.key)) this.cache[acc.key] = r.data.newer;
  },
  async push(acc) {
    if (!this.ready() || !this.canWrite) return; const k = acc.key;
    if (this.writing[k]) { this.pending[k] = acc; return; }
    this.writing[k] = true;
    try {
      if (this.mode === 'server') await this.pushServer(acc);
      else await this.db.collection('data/users/' + this.uid).doc('acc_' + k).set(JSON.parse(JSON.stringify(acc)));
      if (!this.pending[k]) this.dirty.delete(k);
      if (this.warned && !this.dirty.size) { this.warned = false; toast('✅ Đã lưu lại tiến độ.'); }
    }
    catch (e) {
      const code = e && e.code;
      if (code === 'unavailable') {
        if (!this.warned) { this.warned = true; toast('📶 Mất kết nối. Đừng đóng game, tiến độ sẽ được lưu khi có mạng lại.'); }
        setTimeout(() => this.push(this.cache[k] || acc), (this.mode === 'server' ? 5000 : 1500) + Math.random() * 1500);
      }
      else if (code === 'locked' && this.mode === 'server') {
        this.dirty.delete(k); delete this.pending[k];
        if (me && me.key === k) { me.locked = true; toast('🔒 Tài khoản của bé vừa bị khóa. Bé vẫn xem được thông tin nhưng chưa chơi được.'); renderHome(); show('home'); }
      }
      else if (code === 'deleted' && this.mode === 'server') {
        this.dirty.delete(k); delete this.pending[k]; Cloud.forget(k); delete this.cache[k]; toast('Tài khoản này đã bị chủ game xóa.');
        if (me && me.key === k) logout(); else renderAuth();
      }
      else if (code === 'revoked' && this.mode === 'server') { Cloud.forget(k); toast('Phiên đăng nhập đã hết hạn. Bé đăng nhập lại để lưu tiến độ nhé.'); if (me && me.key === k) logout(); }
      else if (['invalid_argument', 'revoked', 'not_granted', 'capability_disabled'].includes(code)) { this.canWrite = false; toast('⚠️ Không lưu được tiến độ: bạn chưa có quyền ghi vào kho dữ liệu.'); }
      else if (code === 'quota_exceeded') toast('⚠️ Kho dữ liệu đã đầy, tiến độ mới chưa được lưu.');
    }
    this.writing[k] = false;
    if (this.pending[k]) { const n = this.pending[k]; delete this.pending[k]; this.push(n); }
  },
  save(acc) {
    acc.updatedAt = Date.now(); this.cache[acc.key] = acc; this.dirty.add(acc.key);
    clearTimeout(this.timers[acc.key]); this.timers[acc.key] = setTimeout(() => this.push(this.cache[acc.key]), 800);
    LB.sync();
  },
  list() { return Object.values(this.cache).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)); },
};
// còn tiến độ chưa lưu xong thì hỏi lại trước khi đóng trang
addEventListener('beforeunload', e => { if (Store.dirty.size) { e.preventDefault(); e.returnValue = ''; } });

async function hashPw(salt, pw) {
  const data = salt + '|' + pw;
  try { if (crypto && crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } } catch (e) { }
  let h = 2166136261; for (let i = 0; i < data.length; i++) { h ^= data.charCodeAt(i); h = Math.imul(h, 16777619); } return 'f' + (h >>> 0).toString(16);
}
const newSalt = () => { try { return [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return Math.random().toString(36).slice(2); } };
