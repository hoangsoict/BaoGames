/* Hộp quà: giá, số món, tỉ lệ độ hiếm, tỉ lệ ra mảnh ghép, xu trả lại khi trùng */
const BOXES = [
  { id: 'wood', name: 'Hộp Gỗ', icon: '🎁', cost: 60, rolls: 1, odds: { c: .72, r: .24, e: .04, l: 0 }, frag: .30, refund: 15, color: '#c98d5b' },
  { id: 'crystal', name: 'Hộp Pha Lê', icon: '💎', cost: 150, rolls: 2, odds: { c: .25, r: .50, e: .20, l: .05 }, frag: .40, refund: 25, color: '#4cc9f0' },
  { id: 'gold', name: 'Hộp Hoàng Kim', icon: '👑', cost: 350, rolls: 3, odds: { c: 0, r: .35, e: .45, l: .20 }, frag: .45, refund: 40, color: '#f4a100' },
];
const SET_BONUS = 100;
