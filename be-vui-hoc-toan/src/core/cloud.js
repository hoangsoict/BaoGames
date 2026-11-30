/* ---------- Máy chủ riêng của game (bản chạy trên Vercel, dữ liệu ở Supabase) ----------
   Chỉ dùng khi KHÔNG chạy trong artifact claude.ai. API nằm ở thư mục api/ (cùng tên miền).
   Mỗi tài khoản đã đăng nhập trên máy này giữ một "vé" (token) trong localStorage. */
const Cloud = {
  on: false, tokens: {}, pin: null,
  loadTokens() { try { this.tokens = JSON.parse(localStorage.getItem('bvht_tokens') || '{}') || {}; } catch (e) { this.tokens = {}; } },
  saveTokens() { try { localStorage.setItem('bvht_tokens', JSON.stringify(this.tokens)); } catch (e) { } },
  async call(method, path, body, key) {
    const headers = { 'Content-Type': 'application/json' };
    if (key && this.tokens[key]) headers.Authorization = 'Bearer ' + this.tokens[key];
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 10000);
    try {
      const r = await fetch('/api/' + path, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: ctl.signal, cache: 'no-store' });
      let data = {}; try { data = await r.json(); } catch (e) { }
      return { ok: r.ok, status: r.status, data };
    } catch (e) { return { ok: false, status: 0, data: {} }; }
    finally { clearTimeout(t); }
  },
  prepare() {
    if (!/^https?:$/.test(location.protocol)) return false;
    this.loadTokens();
    try { this.pin = sessionStorage.getItem('bvht_pin'); } catch (e) { }
    return true;
  },
  async ping() { const r = await this.call('GET', 'ping'); return !!(r.ok && r.data.ok); },
  keep(r) { if (r.ok && r.data.token) { this.tokens[r.data.acc.key] = r.data.token; this.saveTokens(); } return r; },
  async register(name, pw, acc) { return this.keep(await this.call('POST', 'register', { name, pw, acc })); },
  async login(name, pw) { return this.keep(await this.call('POST', 'login', { name, pw })); },
  load(key) { return this.call('GET', 'account', null, key); },
  forget(key) { delete this.tokens[key]; this.saveTokens(); },
  save(acc) { return this.tokens[acc.key] ? this.call('PUT', 'account', { acc }, acc.key) : Promise.resolve({ ok: false, status: 401, data: {} }); },
  leaderboard() { return this.call('GET', 'leaderboard'); },
  admin(body) { return this.call('POST', 'admin', Object.assign({ pin: this.pin }, body)); },
};
