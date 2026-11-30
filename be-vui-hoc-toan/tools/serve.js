/* Chạy thử trên máy với DỮ LIỆU THẬT (Supabase), giống bản Vercel.
   Cần: Node 20+, đã chạy `npm install` một lần, file .env.local có SUPABASE_URL và SUPABASE_SECRET_KEY.
   Chạy: node tools/serve.js   rồi mở http://localhost:3000
   Mọi thay đổi (xu, đồ, tài khoản mới) ghi thẳng vào database thật. */
const http = require('http'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), PORT = +process.env.PORT || 3000;

// Nạp .env.local (không cần thư viện dotenv)
const envFile = path.join(ROOT, '.env.local');
if (fs.existsSync(envFile)) for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if (!m || process.env[m[1]]) continue;
  process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
}

// Build lại để luôn chạy bản mới nhất
for (const py of process.platform === 'win32' ? ['python', 'py', 'python3'] : ['python3', 'python']) {
  const r = spawnSync(py, ['build.py'], { cwd: ROOT, stdio: 'inherit' }); if (r.status === 0) break;
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  // Bọc res cho giống Vercel: res.status(..).json(..)
  res.status = c => { res.statusCode = c; return res; };
  res.json = o => { if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); return res; };
  const m = url.pathname.match(/^\/api\/([a-z]+)$/);
  if (m) {
    const file = path.join(ROOT, 'api', m[1] + '.js');
    if (!fs.existsSync(file)) return res.status(404).json({ error: 'not_found' });
    let raw = ''; for await (const c of req) raw += c;
    try { req.body = raw ? JSON.parse(raw) : {}; } catch (e) { req.body = raw; }
    try { await require(file)(req, res); } catch (e) { console.error(e); if (!res.writableEnded) res.status(500).json({ error: 'server' }); }
    return;
  }
  const html = path.join(ROOT, 'dist', 'index.html');
  res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'no-store');
  res.end(fs.readFileSync(html));
}).listen(PORT, () => console.log(`\n▶ Mở http://localhost:${PORT}  (dữ liệu THẬT trên Supabase — Ctrl+C để tắt)\n`));
