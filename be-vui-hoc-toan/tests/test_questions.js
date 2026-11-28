// Chạy: node tests/test_questions.js
// Sinh 3000 câu cho mỗi chủ đề x 3 mức độ, kiểm tra đáp án có trong lựa chọn, không trùng, không lỗi số.
const fs = require('fs'), path = require('path');
const QDIR = path.join(__dirname, '../src/content/questions');
const qsrc = ['_kit.js', ...fs.readdirSync(QDIR).filter(f => /^grade\d+\.js$/.test(f)).sort()]
  .map(f => fs.readFileSync(path.join(QDIR, f), 'utf8')).join('\n');
eval(fs.readFileSync(path.join(__dirname, '../src/core/util.js'), 'utf8').replace(/^const \$ =.*$/m, '') + '\n' + qsrc + ';global.GEN=GEN;');
let bad = 0, total = 0;
for (const k of Object.keys(GEN)) for (const d of [1, 2, 3]) for (let i = 0; i < 3000; i++) {
  const q = GEN[k](d), txt = JSON.stringify(q), errs = []; total++;
  if (q.ch.some(c => c.startsWith('−'))) errs.push('lựa chọn âm');
  if (!q.ch.includes(q.ans)) errs.push('đáp án không có trong lựa chọn');
  if (new Set(q.ch).size !== q.ch.length) errs.push('lựa chọn trùng');
  if (q.ch.length !== (q.cols === 3 ? 3 : 4)) errs.push('số lựa chọn ' + q.ch.length);
  if (/NaN|undefined|Infinity/.test(txt)) errs.push('giá trị lỗi');
  if (errs.length) { bad++; if (bad < 20) console.log(k, d, errs.join(', '), q.big || q.q, q.ans, q.ch); }
}
console.log(`${total} câu, ${bad} lỗi`);
process.exit(bad ? 1 : 0);
