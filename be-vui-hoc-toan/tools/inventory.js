// Chạy: node tools/inventory.js [topics|items|sets|chars|boxes|all]
// In gọn danh sách id hiện có để thêm nội dung mà KHÔNG phải đọc cả file dữ liệu (tiết kiệm token).
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '../src');
const files = ['core/util.js', 'core/svg.js', 'content/questions/_kit.js',
  ...fs.readdirSync(path.join(SRC, 'content/questions')).filter(f => /^grade\d+\.js$/.test(f)).sort().map(f => 'content/questions/' + f),
  'content/characters.js', 'content/items.js', 'content/sets.js', 'content/backgrounds.js', 'content/boxes.js', 'content/economy.js', 'avatar/catalog.js'];
const code = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') +
  '\n;({GEN,GRADES,CHARS,ITEM_DEFS,SETS,BGS,BOXES,SET_BONUS,LEVELS,ROUND,DAILY,ROUND_BONUS,PERFECT_BONUS,STREAK_BONUS,RETRY_PTS,WELCOME,IT})';
const C = vm.runInNewContext(code, { document: { getElementById: () => null }, console });
const what = process.argv[2] || 'all', show = k => what === 'all' || what === k;

if (show('topics')) {
  console.log('## Chủ đề câu hỏi (mã | tên) — content/questions/gradeN.js');
  for (const [g, v] of Object.entries(C.GRADES)) console.log(`Lớp ${g}: ` + v.topics.map(t => `${t[0]} ${t[2]}`).join(' · '));
}
if (show('chars')) {
  console.log('\n## Nhân vật — content/characters.js');
  console.log(C.CHARS.map(c => `${c.id}(${c.r}${c.kind ? ',' + c.kind : ''})`).join(' '));
}
if (show('items')) {
  console.log('\n## Vật phẩm theo nhóm — content/items.js   [độ hiếm: s khởi đầu, c thường, r hiếm, e sử thi, l huyền thoại]');
  const byCat = {};
  for (const d of C.ITEM_DEFS) (byCat[d[2]] ||= []).push(`${d[0]}(${d[3]})`);
  for (const [k, v] of Object.entries(byCat)) console.log(`${k} [${v.length}]: ${v.join(' ')}`);
  const tpl = {};
  for (const i of Object.values(C.IT)) if (i.cat !== 'char') (tpl[i.cat] ||= new Set()).add(i.t);
  console.log('\nMẫu vẽ (template) đang có theo nhóm — dùng lại được khi thêm đồ:');
  for (const [k, v] of Object.entries(tpl)) console.log(`  ${k}: ${[...v].filter(Boolean).join(', ')}`);
  console.log('Phông nền (BGS): ' + Object.keys(C.BGS).join(', '));
}
if (show('sets')) {
  console.log('\n## Bộ sưu tập 5 mảnh — content/sets.js');
  for (const s of C.SETS) console.log(`${s.id} "${s.name}": ` + s.items.map(i => `${i[0]}(${i[2]})`).join(' '));
}
if (show('boxes')) {
  console.log('\n## Kinh tế — content/boxes.js, content/economy.js');
  for (const b of C.BOXES) console.log(`${b.id}: ${b.cost} xu, ${b.rolls} món, tỉ lệ ${JSON.stringify(b.odds)}, mảnh ${b.frag}, hoàn ${b.refund}`);
  console.log(`SET_BONUS ${C.SET_BONUS} · mức ${C.LEVELS.map(l => l.n + '=' + l.pts).join(' ')} · ROUND ${C.ROUND} · DAILY ${C.DAILY} · ROUND_BONUS ${C.ROUND_BONUS} · PERFECT ${C.PERFECT_BONUS} · STREAK ${C.STREAK_BONUS} · RETRY ${C.RETRY_PTS} · WELCOME ${C.WELCOME}`);
}
console.log(`\nTổng: ${Object.keys(C.GEN).length} chủ đề, ${C.CHARS.length} nhân vật, ${C.ITEM_DEFS.length} vật phẩm, ${C.SETS.length} bộ`);
