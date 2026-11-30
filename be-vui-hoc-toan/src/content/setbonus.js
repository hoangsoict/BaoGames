/* --------- Thưởng bộ theo số mảnh ĐANG MẶC (kiểu Diablo) ---------
   Mỗi bộ: 4 mức 2/3/4/5 món. Mức có `st` cộng chỉ số; mức có `fx` là hiệu ứng trong trận đánh quái.
   Mức chưa đạt hiện "❓ Bí ẩn". Khóa là id bộ trong SETS (không đổi). */
const SET_TIERS = {
  ice: [{ n: 2, st: { def: 5 } }, { n: 3, st: { hp: 30 } },
    { n: 4, fx: 'freeze', name: 'Đóng băng', desc: 'Khi trả lời sai, 30% quái bị đóng băng, không đánh được' },
    { n: 5, fx: 'blizzard', name: 'Bão tuyết', desc: 'Đúng 5 câu liên tiếp thì tung đòn băng ×3' }],
  astro: [{ n: 2, st: { atk: 3 } }, { n: 3, st: { crit: 8 } },
    { n: 4, fx: 'jet', name: 'Phản lực', desc: 'Câu đúng đầu tiên của trận gây ×2 sát thương' },
    { n: 5, fx: 'meteor', name: 'Mưa thiên thạch', desc: 'Chí mạng gây ×3 thay vì ×2' }],
  pirate: [{ n: 2, st: { luck: 10 } }, { n: 3, st: { atk: 4 } },
    { n: 4, fx: 'treasure', name: 'Kho báu', desc: 'Thắng trận được thêm 50% xu' },
    { n: 5, fx: 'parrot', name: 'Vẹt mách nhỏ', desc: 'Mỗi trận 1 lần tự bỏ 2 đáp án sai' }],
  ninja: [{ n: 2, st: { dodge: 5 } }, { n: 3, st: { crit: 5 } },
    { n: 4, fx: 'counter', name: 'Phản đòn', desc: 'Né thành công thì đánh trả 1×⚔️' },
    { n: 5, fx: 'shadow', name: 'Bóng ninja', desc: 'Trả lời đúng trong 5 giây thì luôn chí mạng' }],
  fairy: [{ n: 2, st: { hp: 20 } }, { n: 3, st: { dodge: 5 } },
    { n: 4, fx: 'regen', name: 'Hồi xuân', desc: 'Mỗi câu đúng hồi 3% máu' },
    { n: 5, fx: 'revive', name: 'Phép tiên', desc: 'Mỗi trận được hồi sinh 1 lần với 50% máu' }],
  hero: [{ n: 2, st: { atk: 3 } }, { n: 3, st: { def: 4 } },
    { n: 4, fx: 'bolt', name: 'Tia chớp', desc: 'Đúng 3 câu liên tiếp thì thêm 1 đòn sét 1×⚔️' },
    { n: 5, fx: 'rage', name: 'Siêu anh hùng', desc: 'Máu dưới 30% thì ⚔️ ×2' }],
  beach: [{ n: 2, st: { luck: 8 } }, { n: 3, st: { hp: 25 } },
    { n: 4, fx: 'wave', name: 'Sóng biển', desc: 'Cứ 4 câu đúng thì chặn đòn kế tiếp của quái' },
    { n: 5, fx: 'sunny', name: 'Nắng hè', desc: 'Xu thưởng +30%, tỉ lệ rơi trứng ×2' }],
  school: [{ n: 2, st: { atk: 2, hp: 10 } }, { n: 3, st: { crit: 5 } },
    { n: 4, fx: 'study', name: 'Chăm học', desc: 'Thú cưng nhận thêm 50% kinh nghiệm' },
    { n: 5, fx: 'honor', name: 'Học sinh giỏi', desc: 'Thắng mà không sai câu nào thì được thêm 1 Hộp Gỗ' }],
};
