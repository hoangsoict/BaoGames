/* --------- Chỉ số chiến đấu. Đổi số ở đây để cân bằng game. ---------
   hp ❤️ Máu · atk ⚔️ Công · def 🛡️ Thủ · crit 💥 Chí mạng (%) · dodge 🌀 Né (%) · luck 🍀 May mắn (%) */
const STAT_KEYS = ['hp', 'atk', 'def', 'crit', 'dodge', 'luck'];
const STAT_INFO = { hp: ['❤️', 'Máu'], atk: ['⚔️', 'Công'], def: ['🛡️', 'Thủ'], crit: ['💥', 'Chí mạng', '%'], dodge: ['🌀', 'Né', '%'], luck: ['🍀', 'May mắn', '%'] };
const BASE_STATS = { hp: 100, atk: 10, def: 0, crit: 5, dodge: 0, luck: 0 };
const STAT_CAP = { crit: 40, dodge: 30, luck: 50 };
const PER_LEVEL = { hp: 5, atk: 1 }; // mỗi cấp của bé

/* Chỉ số theo ô đồ × độ hiếm [khởi đầu, thường, hiếm, sử thi, huyền thoại]. Đồ trong bộ dùng mức sử thi. */
const SLOT_STATS = {
  hand: { atk: [2, 4, 7, 11, 16] },
  back: { atk: [0, 2, 4, 6, 9], crit: [0, 1, 2, 3, 5] },
  hat: { hp: [5, 10, 15, 25, 40] },
  hair: { hp: [5, 8, 12, 18, 25] },
  top: { hp: [10, 15, 25, 35, 50], def: [1, 2, 3, 5, 7] },
  bottom: { def: [2, 3, 5, 7, 10] },
  dress: { hp: [0, 25, 40, 60, 85], def: [0, 5, 8, 12, 17] },
  shoes: { dodge: [2, 3, 5, 8, 12] },
  glasses: { crit: [0, 3, 5, 8, 12] },
  neck: { hp: [0, 10, 15, 25, 40], def: [0, 1, 2, 3, 5] },
  blush: { luck: [1, 2, 3, 5, 8] }, lips: { luck: [1, 2, 3, 5, 8] }, eyeshadow: { luck: [1, 2, 3, 5, 8] }, sticker: { luck: [1, 2, 3, 5, 8] },
  bg: { luck: [0, 3, 5, 8, 12] },
  char: { hp: [0, 5, 10, 15, 25], atk: [0, 1, 2, 3, 5], crit: [0, 0, 0, 2, 5] },
};
const RAR_IDX = { s: 0, c: 1, r: 2, e: 3, l: 4 };

/* Cấp độ của bé và thú cưng: tối đa 20. Kinh nghiệm = số câu đúng.
   Lên cấp L → L+1 cần 19 × L^1.5 (làm tròn 5). Khoảng 35 câu đúng/ngày (15 phút) → cấp 20 sau ~1 năm. */
const MAX_LEVEL = 20, LEVEL_K = 19;
const LEVEL_EXP = Array.from({ length: MAX_LEVEL - 1 }, (_, i) => Math.round(LEVEL_K * Math.pow(i + 1, 1.5) / 5) * 5);
