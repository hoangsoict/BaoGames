// Chạy: node tests/test_stats.js — kiểm tra bảng cấp, chỉ số đồ, thưởng bộ, chuyển mảnh lẻ của tài khoản cũ.
const fs = require('fs'), path = require('path'), vm = require('vm');
const S = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const src = ['core/svg.js', 'content/characters.js', 'content/items.js', 'content/sets.js', 'content/stats.js', 'content/setbonus.js', 'content/pets.js', 'avatar/catalog.js', 'pet/parts.js', 'pet/render.js', 'core/stats.js'].map(S).join('\n');
const errs = [], ok = (c, m) => { if (!c) errs.push(m); };
const ctx = { ok, console, Math };
vm.runInNewContext(src + `
// Bảng cấp: tăng dần, tổng ~1 năm (12.755 câu đúng), tối đa 20
for (let i = 1; i < LEVEL_EXP.length; i++) ok(LEVEL_EXP[i] > LEVEL_EXP[i - 1], 'cấp ' + (i + 2) + ' không tốn hơn cấp trước');
const total = LEVEL_EXP.reduce((a, b) => a + b, 0);
ok(total === 12755, 'tổng kinh nghiệm ' + total);
ok(levelInfo(0).lv === 1 && levelInfo(19).lv === 1 && levelInfo(20).lv === 2, 'cấp 2 ở 20 kinh nghiệm');
ok(levelInfo(total - 1).lv === 19 && levelInfo(total).lv === 20 && levelInfo(total * 5).lv === 20, 'cấp 20 đúng mốc, không vượt');
// Bé mới chơi
const starter = { stats: { correct: 0 }, outfit: { char: 'ch_girl', hair: 'hr_long', top: 'tp_tee_r', bottom: 'bt_skirt', shoes: 'sh_white', bg: 'bg_class' } };
const s0 = calcStats(starter);
ok(s0.hp === 115 && s0.atk === 10 && s0.def === 3, 'bé mới chơi: ' + JSON.stringify(s0));
// Mặc đầm thì áo, quần không tính
const s1 = calcStats(starter, Object.assign({}, starter.outfit, { dress: 'dr_galaxy' }));
ok(s1.hp === 100 + 5 + 85 && s1.def === 17, 'đầm thay áo + quần: ' + s1.hp + '/' + s1.def);
// Thưởng bộ 2/3/4/5 món
const ice = SETS.find(s => s.id === 'ice').items.map(i => i[0]);
for (let n = 0; n <= 5; n++) {
  const o = Object.assign({}, starter.outfit); ice.slice(0, n).forEach(id => o[IT[id].cat] = id);
  const st = calcStats(starter, o);
  ok((st.sets.ice || 0) === n, 'đếm mảnh băng ' + n);
  ok(st.fx.includes('freeze') === (n >= 4) && st.fx.includes('blizzard') === (n >= 5), 'hiệu ứng bộ băng ở ' + n + ' món');
}
// Giới hạn %
const capped = calcStats({ stats: { correct: 99999 } }, { glasses: 'gl_star', back: 'bk_butterfly', char: 'ch_dragon' });
ok(capped.crit <= STAT_CAP.crit && capped.dodge <= STAT_CAP.dodge, 'giới hạn %');
ok(capped.atk === 10 + 19 + 9 + 5, 'công cấp 20: ' + capped.atk);
// Thú cưng: tỉ lệ trứng, chỉ số theo cấp, nội tại %
EGGS.forEach(e => ok(Math.abs(Object.values(e.odds).reduce((a, b) => a + b, 0) - 1) < 1e-9, 'tỉ lệ trứng ' + e.id));
EGGS.forEach(e => Object.keys(e.odds).forEach(r => ok(!e.odds[r] || PETS.some(p => p.r === r), 'trứng ' + e.id + ' thiếu thú ' + r)));
ok(PET_STARTERS.length === 3, 'cần 3 thú khởi đầu');
PETS.forEach(p => ok(PET_SP[p.sp] && PET_GROWTH[p.r] && p.skill && p.skill.mp > 0, 'thú thiếu dữ liệu ' + p.id));
const pl = petStats('pet_dragon', 0), ph = petStats('pet_dragon', 99999);
ok(pl.hp === 40 && pl.atk === 6 && ph.hp === 170 && ph.atk === 25, 'chỉ số rồng ' + JSON.stringify([pl, ph]));
const withPet = Object.assign({}, starter, { pets: { owned: { pet_wolf: { exp: 0 } }, active: 'pet_wolf' } });
const sw = calcStats(withPet);
ok(sw.hp === 115 + 30 && sw.atk === Math.round((10 + 4) * 1.1), 'sói cộng chỉ số: ' + sw.hp + '/' + sw.atk);
ok(/^<svg/.test(petSVG('pet_angelbun', 20)) && !/NaN|undefined/.test(PETS.map(p => petSVG(p.id, 1) + petSVG(p.id, 20)).join('')), 'vẽ thú lỗi');
// Mọi bộ đều có đủ 4 mức thưởng
SETS.forEach(s => ok(SET_TIERS[s.id] && SET_TIERS[s.id].map(t => t.n).join() === '2,3,4,5', 'thiếu thưởng bộ ' + s.id));
`, ctx);
// Tài khoản cũ có mảnh lẻ: ensureStats đưa mảnh vào tủ đồ (chỉ chạy đoạn chuyển dữ liệu)
const st = S('core/state.js'), m = st.match(/a\.items = a\.items[\s\S]*?a\.items\.push\(id\); \}\);/)[0];
const acc = { frags: { ice: ['st_ice_hair', 'st_ice_wand'] }, items: ['hr_long'] };
vm.runInNewContext(src + '\nconst a = acc;\n' + m, Object.assign({ acc }, ctx));
ok(acc.items.includes('st_ice_hair') && acc.items.includes('st_ice_wand') && acc.items.length === 3 && Array.isArray(acc.fxSeen), 'chuyển mảnh lẻ: ' + acc.items);
// Tài khoản admin (bản Vercel): xu vô hạn, mở khóa mọi đồ, bộ, thú; tài khoản thường thì không
const stSrc = src + '\n' + S('content/economy.js') + '\n' + S('core/state.js');
const run = (key) => { const a = { key, coins: 5, items: [], frags: {}, sets: [] }; vm.runInNewContext(stSrc + '\nensureStats(acc); acc.n = [PETS.length, SETS.length, Object.keys(IT).length];', { acc: a, ok, console, Math, Store: { mode: 'server' } }); return a; };
const adm = run('admin'), kid = run('bena');
ok(adm.coins === 999999 && adm.lbShow === false, 'admin: xu vô hạn, ẩn bảng xếp hạng');
ok(Object.keys(adm.pets.owned).length === adm.n[0] && adm.sets.length === adm.n[1] && adm.items.length === adm.n[2], 'admin mở khóa đủ: ' + [Object.keys(adm.pets.owned).length, adm.sets.length, adm.items.length]);
ok(kid.coins === 5 && kid.items.length === 0 && kid.sets.length === 0 && !Object.keys(kid.pets.owned).length, 'tài khoản thường không bị mở khóa');
errs.forEach(e => console.log('✗', e));
console.log(`chỉ số: ${errs.length} lỗi`);
process.exit(errs.length ? 1 : 0);
