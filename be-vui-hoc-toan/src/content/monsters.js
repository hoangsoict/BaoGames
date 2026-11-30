/* --------- Quái trong chế độ Phiêu lưu. Mỗi chủ đề toán có 3 quái + 1 trùm. ---------
   d: mức câu hỏi (1 Dễ, 2 Vừa, 3 Khó) · coin: xu thưởng khi thắng · sp: mẫu vẽ trong battle/monster.js
   Theo lớp: máu × (1 + MON_HP_SCALE × (lớp − 1)), công × (1 + MON_ATK_SCALE × (lớp − 1)); thủ không đổi.
   Bé mới chơi (⚔️10) lớp 1 cần khoảng 5 / 8 / 12 / 18 câu đúng; sai liên tục khoảng 7 / 5 / 4 / 3 câu thì thua. */
const MON_TIERS = [
  { n: 'Dễ', name: 'Slime', sp: 'slime', hp: 50, atk: 22, def: 0, coin: 20, d: 1 },
  { n: 'Vừa', name: 'Yêu tinh', sp: 'imp', hp: 72, atk: 28, def: 2, coin: 30, d: 2 },
  { n: 'Khó', name: 'Quỷ đá', sp: 'golem', hp: 96, atk: 34, def: 4, coin: 40, d: 3 },
  { n: 'Trùm', name: 'Rồng', sp: 'dragon', hp: 126, atk: 38, def: 6, coin: 100, d: 3, boss: true },
];
const MON_HP_SCALE = .25, MON_ATK_SCALE = .15;
/* Quái mạnh lên theo sức mạnh của bé (đồ, cấp, thú): máu quái × (⚔️ bé / 10)^0.85, công quái × (❤️ bé / 115)^0.75.
   Mũ < 1 nên đồ xịn vẫn giúp thắng nhanh hơn và chịu được nhiều câu sai hơn, nhưng không bao giờ 1–2 câu là xong.
   Mô phỏng lớp 2 (câu đúng cần để thắng Dễ/Vừa/Khó/Trùm): mới chơi ⚔️10 ≈ 7/10/14/22 · ⚔️40 ≈ 5/7/10/12 · ⚔️90 ≈ 4/5/7/9. */
const MON_REF = { atk: 10, hp: 115 }, MON_POW_HP = .85, MON_POW_ATK = .75;
// Một lần dùng chiêu gây tối đa 40% máu quái thường, 25% máu trùm (không còn 1 chiêu là chết)
const SKILL_CAP = .4, SKILL_CAP_BOSS = .25;
const BOSS_HEAVY_EVERY = 3, BOSS_HEAVY_MUL = 1.5; // cứ 3 đòn của trùm thì có 1 đòn mạnh ×1.5
const MP_PER_CORRECT = 20, MP_MAX = 100;
// Bị quái đánh trúng: +10 💧. Mỗi lần máu tụt xuống dưới 30%: thêm +50 💧 (hồi lại trên 30% thì lần sau tụt xuống được thưởng tiếp)
const MP_ON_HURT = 10, MP_LOW_HP = 50, LOW_HP = .3;
const BOSS_EGG_CHANCE = .15; // tỉ lệ rơi Trứng Thường khi thắng trùm (May mắn làm tăng)
const FAST_SECONDS = 5; // trả lời trong 5 giây được tính là nhanh (bộ Ninja)
const MON_COLORS = ['#7bd389', '#ff8fab', '#4cc9f0', '#ffb347', '#b388ff', '#ff6b6b', '#43aa8b', '#577590', '#f9c74f'];
