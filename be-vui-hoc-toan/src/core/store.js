/* ---------- Lưu trữ: kho dữ liệu artifact claude.ai HOẶC máy chủ Vercel/Supabase (cloud.js), luôn kèm bản trên trình duyệt ----------
   mode: 'local' (chỉ máy này) · 'cloud' (artifact claude.ai) · 'server' (Vercel + Supabase) */
const LS_KEY = 'beVuiHocToan_v2';
const Store = {
  cache: {}, db: null, uid: null, mode: 'local', canWrite: true, timers: {}, writing: {}, pending: {},
  loadLocal() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (e) { return {}; } },
  saveLocal() { try { localStorage.setItem(LS_KEY, JSON.stringify(this.cache)); } catch (e) { } },
  async init() {
    this.cache = this.loadLocal();
    try {
      if (!(window.claude && window.claude.use)) return await this.initServer();
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const col = db.collection('data/users/' + id);
      const snap = await Promise.race([col.get(), new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), 10000))]);
      this.db = db; this.uid = id; this.mode = 'cloud';
      LB.start(db, id, user);
      const remoteKeys = new Set();
      snap.docs.forEach(d => {
        if (!d.exists || !d.id.startsWith('acc_')) return;
        const a = JSON.parse(JSON.stringify(d.data())), k = d.id.slice(4); remoteKeys.add(k);
        const loc = this.cache[k];
        if (!loc || (a.updatedAt || 0) >= (loc.updatedAt || 0)) this.cache[k] = a; else this.push(loc);
      });
      for (const k in this.cache) if (!remoteKeys.has(k)) this.push(this.cache[k]);
      this.saveLocal();
    } catch (e) { this.db = null; this.mode = 'local'; }
  },
  async initServer() {
    if (!(await Cloud.init())) return;
    this.mode = 'server'; LB.startServer();
    // đồng bộ các tài khoản đã đăng nhập trên máy này: bản nào mới hơn thì thắng (server trả bản mới hơn nếu có)
    for (const k in this.cache) if (Cloud.tokens[k]) this.push(this.cache[k]);
  },
  async pushServer(acc) {
    const r = await Cloud.save(acc);
    if (r.status === 0 || r.status >= 500) throw { code: 'unavailable' };
    if (r.status === 401) { delete Cloud.tokens[acc.key]; Cloud.saveTokens(); return; } // vé hết hạn: lần đăng nhập sau sẽ đồng bộ lại
    if (r.data.newer && !(me && me.key === acc.key)) { this.cache[acc.key] = r.data.newer; this.saveLocal(); if (!me) renderAuth(); }
  },
  async push(acc) {
    if (!(this.db || this.mode === 'server') || !this.canWrite) return; const k = acc.key;
    if (this.writing[k]) { this.pending[k] = acc; return; }
    this.writing[k] = true;
    try {
      if (this.mode === 'server') await this.pushServer(acc);
      else await this.db.collection('data/users/' + this.uid).doc('acc_' + k).set(JSON.parse(JSON.stringify(acc)));
    }
    catch (e) {
      if (e && e.code === 'unavailable') { setTimeout(() => this.push(this.cache[k] || acc), (this.mode === 'server' ? 8000 : 1500) + Math.random() * 1500); }
      else if (e && ['invalid_argument', 'revoked', 'not_granted', 'capability_disabled'].includes(e.code)) { this.canWrite = false; this.mode = 'local'; renderStorageNote(); }
      else if (e && e.code === 'quota_exceeded') toast('Kho lưu trữ đã đầy, tiến độ chỉ được lưu trên máy này.');
    }
    this.writing[k] = false;
    if (this.pending[k]) { const n = this.pending[k]; delete this.pending[k]; this.push(n); }
  },
  save(acc) {
    acc.updatedAt = Date.now(); this.cache[acc.key] = acc; this.saveLocal();
    clearTimeout(this.timers[acc.key]); this.timers[acc.key] = setTimeout(() => this.push(acc), 800);
    LB.sync();
  },
  list() { return Object.values(this.cache).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)); },
};

async function hashPw(salt, pw) {
  const data = salt + '|' + pw;
  try { if (crypto && crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } } catch (e) { }
  let h = 2166136261; for (let i = 0; i < data.length; i++) { h ^= data.charCodeAt(i); h = Math.imul(h, 16777619); } return 'f' + (h >>> 0).toString(16);
}
const newSalt = () => { try { return [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return Math.random().toString(36).slice(2); } };
