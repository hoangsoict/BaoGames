// Chạy: node tests/test_battle.js — mô phỏng trận đánh: đúng hết thì thắng, sai liên tục thì thua sau số câu hợp lý, chiêu thú chạy được.
const fs = require('fs'), path = require('path'), vm = require('vm');
const S = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const src = ['content/stats.js', 'content/pets.js', 'content/monsters.js', 'battle/engine.js'].map(S).join('\n');
const errs = [], ok = (c, m) => { if (!c) errs.push(m); };
vm.runInNewContext(src + `
const newbie = { hp: 115, atk: 10, def: 3, crit: 5, dodge: 0, luck: 0, fx: [] };
const strong = { hp: 560, atk: 90, def: 25, crit: 35, dodge: 12, luck: 30, fx: ['freeze', 'blizzard', 'revive'] };
const run = (st, grade, tier, correctRate, skill, seed = 1) => {
  let s = seed; const rng = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const B = newBattle(st, monStats(tier, grade, st), skill, rng); let n = 0;
  while (!B.over && n < 500) { n++; if (rng() < correctRate) battleCorrect(B, true); else battleWrong(B); if (skill && B.mp >= skill.mp) battleSkill(B); }
  return { B, n };
};
for (let g = 1; g <= 5; g++) for (let t = 0; t < 4; t++) {
  const a = run(newbie, g, t, 1); ok(a.B.over === 'win', 'đúng hết phải thắng: lớp ' + g + ' quái ' + t);
  const b = run(newbie, g, t, 0); ok(b.B.over === 'lose' && b.n >= 2 && b.n <= 12, 'sai hết phải thua sau 2–12 câu: lớp ' + g + ' quái ' + t + ' → ' + b.n);
  const c = run(strong, g, t, 1); ok(c.B.over === 'win' && c.n >= 1, 'người mạnh thắng: ' + g + '/' + t);
}
// Bé mới chơi, lớp 2, đánh trùm cần khoảng bao nhiêu câu đúng
const boss = run(newbie, 2, 3, 1); ok(boss.n >= 15 && boss.n <= 30, 'trùm lớp 2 cần ' + boss.n + ' câu');
console.log('Bé mới chơi, lớp 2: ' + [0, 1, 2, 3].map(t => MON_TIERS[t].n + ' ' + run(newbie, 2, t, 1).n + ' câu').join(', '));
// Mọi chiêu thú đều có tác dụng và không làm lỗi số
PETS.forEach(p => {
  const B = newBattle(newbie, monStats(3, 2), p.skill); B.mp = B.mpMax; B.hp = 1;
  const hp0 = B.mon.hp, ev = battleSkill(B);
  ok(ev.length >= 2, 'chiêu không có tác dụng: ' + p.skill.id);
  ok(!/NaN|undefined/.test(JSON.stringify([B.hp, B.mon.hp, B.mp, ev])), 'chiêu lỗi số: ' + p.skill.id);
  ok(B.mpMax >= p.skill.mp, 'không đủ 💧 tối đa cho chiêu ' + p.skill.id);
});
// Chiêu đánh: thú càng hiếm thì sát thương trên mỗi 💧 càng cao (không tính bộ đồ)
{ const per = id => { const p = PETS.find(x => x.skill.id === id), B = newBattle(Object.assign({}, newbie, { atk: 100 }), { hp: 1e9, maxHp: 1e9, atk: 1, def: 0 }, p.skill); B.mp = B.mpMax; battleSkill(B);
    const dot = id === 'firetail' ? 3 * 50 : 0; return (1e9 - B.mon.hp + dot) / p.skill.mp; };
  const s = Math.max(per('bark'), per('scratch')), r = per('firetail'), e = per('howl'), l = per('dragonbreath');
  ok(s < r && r < e && e < l, 'sát thương/💧 phải tăng theo độ hiếm: ' + [s, r, e, l].map(x => x.toFixed(2)).join(' < ')); }
// Quái mạnh lên theo bé: người mạnh vẫn cần nhiều câu đúng (không 1–2 câu là xong)
for (let g = 1; g <= 5; g++) { const strongNoCrit = Object.assign({}, strong, { crit: 0, fx: [] });
  const d = run(strongNoCrit, g, 0, 1).n, b = run(strongNoCrit, g, 3, 1).n;
  ok(d >= 4 && b >= 9, 'người mạnh hạ quái quá nhanh: lớp ' + g + ' Dễ ' + d + ' câu, Trùm ' + b + ' câu'); }
// Chiêu không vượt giới hạn % máu quái (thường 40%, trùm 25%)
for (const t of [0, 3]) for (const id of ['dragonbreath', 'howl', 'scratch', 'rebirthfire']) {
  const p = PETS.find(x => x.skill.id === id), m = monStats(t, 2, strong), B = newBattle(Object.assign({}, strong, { atk: 999 }), m, p.skill); B.mp = B.mpMax; battleSkill(B);
  const lost = m.maxHp - B.mon.hp, cap = Math.ceil(m.maxHp * (t === 3 ? SKILL_CAP_BOSS : SKILL_CAP));
  ok(lost <= cap && lost > 0, 'chiêu ' + id + ' vượt giới hạn: ' + lost + '/' + cap); }
// Năng lượng khi bị đánh: +10 mỗi đòn trúng, +50 thêm khi máu tụt dưới 30% (mỗi lần tụt xuống)
{ const B = newBattle(newbie, monStats(3, 1), PETS[0].skill, () => .99); battleWrong(B);
  ok(B.mp === MP_ON_HURT, '+10 💧 khi bị đánh: ' + B.mp);
  B.mp = 0; B.hp = Math.ceil(B.maxHp * LOW_HP) + 1; battleWrong(B);
  ok(B.hp < B.maxHp * LOW_HP && B.mp === MP_ON_HURT + MP_LOW_HP, 'thêm +50 💧 khi máu dưới 30%: ' + B.mp);
  B.mp = 0; battleWrong(B); ok(B.over === 'lose' || B.mp === MP_ON_HURT, 'chỉ thưởng +50 một lần mỗi lần tụt: ' + B.mp);
  const D = newBattle(Object.assign({}, newbie, { dodge: 100 }), monStats(0, 1)); battleWrong(D); ok(D.mp === 0, 'né được thì không có 💧'); }
// Thưởng xu: may mắn và bộ hải tặc làm tăng
const B1 = newBattle(newbie, monStats(0, 1)), B2 = newBattle(Object.assign({}, newbie, { luck: 50, fx: ['treasure'] }), monStats(0, 1));
ok(battleCoins(B2, 0) > battleCoins(B1, 0), 'xu thưởng không tăng theo may mắn');
`, { ok, console, Math, JSON });
errs.forEach(e => console.log('✗', e));
console.log(`trận đánh: ${errs.length} lỗi`);
process.exit(errs.length ? 1 : 0);
