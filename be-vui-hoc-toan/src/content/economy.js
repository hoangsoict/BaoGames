/* Kinh tế xu: mức độ & điểm thưởng. Đổi số ở đây để cân bằng game. */
const LEVELS = [{ n: 'Dễ', i: '🐣', pts: 10 }, { n: 'Vừa', i: '🐥', pts: 15 }, { n: 'Khó', i: '🦅', pts: 20 }];
const ROUND = 10, DAILY = 30, ROUND_BONUS = 20, PERFECT_BONUS = 50, STREAK_BONUS = 10, RETRY_PTS = 5, WELCOME = 100;
const INF_COINS = 999999; // tài khoản admin (chủ game đánh dấu, để thử) luôn được nạp lại số xu này và không bao giờ lên bảng xếp hạng
