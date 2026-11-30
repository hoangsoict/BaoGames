// Kiểm tra bản build: cú pháp và tên trùng ở cấp cao nhất (mọi file JS chạy chung một <script>).
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8');
const js = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).sort((a, b) => b.length - a.length)[0];
try { new vm.Script(js); console.log('bản build: 0 lỗi'); }
catch (e) { console.log('bản build: 1 lỗi: ' + e.message); process.exit(1); }
