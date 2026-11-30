/* Luật trận đánh quái (không đụng tới giao diện, test được).
   Câu đúng: bé đánh quái. Câu sai: quái đánh bé. Mỗi hàm trả về danh sách sự kiện để màn hình diễn hoạt. */
// st: chỉ số của bé (calcStats) để quái mạnh lên theo; bỏ trống = bé mới chơi
function monStats(tier, grade, st) {
  const t = MON_TIERS[tier], pw = (v, ref, e) => Math.pow(Math.max(1, (v || ref) / ref), e);
  const kh = (1 + MON_HP_SCALE * (grade - 1)) * pw(st && st.atk, MON_REF.atk, MON_POW_HP), ka = (1 + MON_ATK_SCALE * (grade - 1)) * pw(st && st.hp, MON_REF.hp, MON_POW_ATK);
  return { hp: Math.round(t.hp * kh), maxHp: Math.round(t.hp * kh), atk: Math.round(t.atk * ka), def: t.def, boss: !!t.boss };
}
function newBattle(st, mon, skill, rng = Math.random) {
  const has = f => st.fx.includes(f);
  return { st, has, rng, mon, skill, hp: st.hp, maxHp: st.hp, mp: 0, mpMax: Math.max(MP_MAX, skill ? skill.mp : 0),
    streak: 0, correct: 0, wrong: 0, hits: 0, firstHit: true, shield: 0, dodgeN: 0, reduce: 0, burn: 0, monSkip: 0,
    revives: st.fx.filter(f => f === 'revive').length, parrot: has('parrot') ? 1 : 0, coinMul: 1, coinBonus: 0, over: null };
}
const dmgOf = (B, mult) => Math.max(1, Math.round(B.atkNow() * mult - B.mon.def / 2));
function battleAtk(B) { return B.st.atk * (B.has('rage') && B.hp < B.maxHp * .3 ? 2 : 1); }
function hurtMon(B, ev, dmg, kind, crit) {
  if (kind === 'skill') { dmg = Math.min(dmg, B.capLeft); if (dmg <= 0) return; B.capLeft -= dmg; } // đã chạm giới hạn chiêu
  B.mon.hp = Math.max(0, B.mon.hp - dmg); ev.push({ t: 'hit', dmg, kind, crit });
  if (B.mon.hp <= 0 && !B.over) { B.over = 'win'; ev.push({ t: 'win' }); }
}
function heal(B, ev, n) { n = Math.min(Math.round(n), B.maxHp - B.hp); if (n > 0) { B.hp += n; ev.push({ t: 'heal', n }); } }
// Bé trả lời đúng. fast: trả lời trong FAST_SECONDS giây
function battleCorrect(B, fast) {
  const ev = [], has = B.has; B.atkNow = () => battleAtk(B);
  B.streak++; B.correct++;
  B.mp = Math.min(B.mpMax, B.mp + MP_PER_CORRECT + (has('owlmp') ? 5 : 0));
  const crit = (has('shadow') && fast) || B.rng() * 100 < B.st.crit;
  let mult = crit ? (has('meteor') ? 3 : 2) : 1;
  if (B.firstHit && has('jet')) mult *= 2;
  B.firstHit = false;
  hurtMon(B, ev, dmgOf(B, mult), 'atk', crit);
  if (B.burn > 0 && !B.over) { B.burn--; hurtMon(B, ev, dmgOf(B, .5), 'burn'); }
  if (has('bolt') && B.streak % 3 === 0 && !B.over) hurtMon(B, ev, dmgOf(B, 1), 'bolt');
  if (has('blizzard') && B.streak % 5 === 0 && !B.over) hurtMon(B, ev, dmgOf(B, 3), 'blizzard');
  if (has('regen')) heal(B, ev, B.maxHp * .03);
  if (has('wave') && B.correct % 4 === 0) { B.shield++; ev.push({ t: 'shield', kind: 'wave' }); }
  return ev;
}
// Bé trả lời sai: quái đánh
function battleWrong(B) {
  const ev = [], has = B.has; B.atkNow = () => battleAtk(B);
  B.streak = 0; B.wrong++;
  if (B.monSkip > 0) { B.monSkip--; ev.push({ t: 'skip' }); return ev; }
  if (has('freeze') && B.rng() < .3) { ev.push({ t: 'freeze' }); return ev; }
  if (B.shield > 0) { B.shield--; ev.push({ t: 'block' }); return ev; }
  if (B.dodgeN > 0 || B.rng() * 100 < B.st.dodge) {
    if (B.dodgeN > 0) B.dodgeN--;
    ev.push({ t: 'dodge' });
    if (has('counter')) hurtMon(B, ev, dmgOf(B, 1), 'counter');
    return ev;
  }
  B.hits++;
  const heavy = B.mon.boss && B.hits % BOSS_HEAVY_EVERY === 0;
  let dmg = Math.max(5, B.mon.atk - B.st.def) * (heavy ? BOSS_HEAVY_MUL : 1);
  if (B.reduce > 0) { B.reduce--; dmg *= .3; }
  const wasLow = B.hp < B.maxHp * LOW_HP;
  dmg = Math.round(dmg); B.hp = Math.max(0, B.hp - dmg); ev.push({ t: 'hurt', dmg, heavy });
  const low = !wasLow && B.hp < B.maxHp * LOW_HP, gain = Math.min(B.mpMax - B.mp, MP_ON_HURT + (low ? MP_LOW_HP : 0));
  if (gain > 0 || low) { B.mp += gain; ev.push({ t: 'mp', n: gain, low }); }
  if (B.hp <= 0) {
    if (B.revives > 0) { B.revives--; B.hp = Math.round(B.maxHp * .5); ev.push({ t: 'revive' }); }
    else { B.over = 'lose'; ev.push({ t: 'lose' }); }
  }
  return ev;
}
// Dùng chiêu của thú cưng (đủ 💧)
function battleSkill(B) {
  const s = B.skill, ev = []; if (!s || B.mp < s.mp || B.over) return ev;
  B.mp -= s.mp; B.atkNow = () => battleAtk(B); ev.push({ t: 'skill', name: s.name });
  B.capLeft = Math.ceil(B.mon.maxHp * (B.mon.boss ? SKILL_CAP_BOSS : SKILL_CAP));
  const critM = B.has('meteor') ? 3 : 2;
  ({
    bark: () => hurtMon(B, ev, dmgOf(B, 1.5), 'skill'),
    scratch: () => { for (let i = 0; i < 3 && !B.over; i++) hurtMon(B, ev, dmgOf(B, .6), 'skill'); },
    peck: () => heal(B, ev, B.maxHp * .2),
    tongue: () => { B.monSkip++; ev.push({ t: 'stun' }); },
    stash: () => { B.coinBonus += 30; ev.push({ t: 'coins', n: 30 }); },
    bubble: () => { B.shield++; ev.push({ t: 'shield' }); },
    firetail: () => { hurtMon(B, ev, dmgOf(B, 2), 'skill'); B.burn = 3; },
    cloudhop: () => { B.dodgeN += 2; heal(B, ev, B.maxHp * .15); ev.push({ t: 'shield', kind: 'dodge' }); },
    owleye: () => ev.push({ t: 'hint' }),
    howl: () => hurtMon(B, ev, dmgOf(B, 2.5 * critM), 'skill', true),
    rainbow: () => { heal(B, ev, B.maxHp * .4); B.shield++; ev.push({ t: 'shield' }); },
    jadeshell: () => { B.reduce = 3; ev.push({ t: 'shield', kind: 'reduce' }); },
    dragonbreath: () => hurtMon(B, ev, dmgOf(B, 7), 'skill'),
    rebirthfire: () => { const before = B.mon.hp; hurtMon(B, ev, dmgOf(B, 3), 'skill'); heal(B, ev, before - B.mon.hp); },
    miracle: () => { heal(B, ev, B.maxHp); B.coinMul *= 2; ev.push({ t: 'coins', n: 0 }); },
  }[s.id] || (() => { }))();
  return ev;
}
// Xu thưởng khi thắng (chưa gồm xu từng câu)
function battleCoins(B, tier) {
  const has = B.has;
  let c = MON_TIERS[tier].coin * (1 + B.st.luck / 100) * (has('treasure') ? 1.5 : 1) * (has('sunny') ? 1.3 : 1);
  return Math.round(c * B.coinMul) + B.coinBonus;
}
function battleEggChance(B) { return BOSS_EGG_CHANCE * (1 + B.st.luck / 100) * (B.has('sunny') ? 2 : 1); }
