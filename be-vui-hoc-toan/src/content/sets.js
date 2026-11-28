/* --------- Bộ thời trang theo chủ đề: mở đủ 5 mảnh ghép mới mặc được --------- */
const SETS = [
  { id: 'ice', name: 'Công chúa Băng Tuyết', icon: '❄️', items: [
    ['st_ice_hair', 'Tóc bạch kim', 'hair', 'long', '#e3f2fd'], ['st_ice_tiara', 'Vương miện băng', 'hat', 'tiara', '#90e0ef'],
    ['st_ice_gown', 'Đầm băng giá', 'dress', 'gown', '#a2d2ff', '❄️'], ['st_ice_shoes', 'Giày pha lê', 'shoes', 'flats', '#caf0f8', '✨'],
    ['st_ice_wand', 'Đũa bông tuyết', 'hand', 'wand', '#90e0ef', '❄️']] },
  { id: 'astro', name: 'Phi hành gia nhí', icon: '🚀', items: [
    ['st_astro_helmet', 'Mũ phi hành gia', 'hat', 'helmet', '#dfe7fd'], ['st_astro_top', 'Áo phi hành gia', 'top', 'astro', '#f8f9fa'],
    ['st_astro_pants', 'Quần phi hành gia', 'bottom', 'pants', '#e9ecef'], ['st_astro_boots', 'Bốt vũ trụ', 'shoes', 'boots', '#adb5bd'],
    ['st_astro_jet', 'Ba lô phản lực', 'back', 'jetpack', '#adb5bd']] },
  { id: 'pirate', name: 'Hải tặc tí hon', icon: '🏴‍☠️', items: [
    ['st_pir_hat', 'Mũ hải tặc', 'hat', 'pirate', '#22223b'], ['st_pir_top', 'Áo thuyền trưởng', 'top', 'pirate', '#c1121f'],
    ['st_pir_pants', 'Quần hải tặc', 'bottom', 'pants', '#6f4518'], ['st_pir_boots', 'Bốt đen', 'shoes', 'boots', '#22223b'],
    ['st_pir_parrot', 'Vẹt cưng', 'hand', 'pet', '', '🦜']] },
  { id: 'ninja', name: 'Ninja Lá Xanh', icon: '🥷', items: [
    ['st_nin_hood', 'Khăn trùm ninja', 'hat', 'ninja', '#1b4332'], ['st_nin_top', 'Áo ninja', 'top', 'ninja', '#2d6a4f'],
    ['st_nin_pants', 'Quần ninja', 'bottom', 'pants', '#1b4332'], ['st_nin_shoes', 'Giày ninja', 'shoes', 'flats', '#081c15'],
    ['st_nin_scroll', 'Cuộn bí kíp', 'hand', 'emoji', '', '📜']] },
  { id: 'fairy', name: 'Tiên Rừng Xanh', icon: '🧚', items: [
    ['st_fai_crown', 'Vòng lá tiên', 'hat', 'emojirow', '', '🍃🌿🌼🌿🍃'], ['st_fai_dress', 'Đầm lá cây', 'dress', 'dress', '#80ed99', '🍀'],
    ['st_fai_shoes', 'Giày lá', 'shoes', 'flats', '#38b000'], ['st_fai_wings', 'Cánh tiên', 'back', 'wings', '#b9fbc0'],
    ['st_fai_wand', 'Đũa hoa', 'hand', 'wand', '#ff8fab', '🌸']] },
  { id: 'hero', name: 'Siêu nhân Tia Chớp', icon: '⚡', items: [
    ['st_hero_mask', 'Mặt nạ anh hùng', 'glasses', 'mask', '#e63946'], ['st_hero_top', 'Áo siêu nhân', 'top', 'hero', '#3a86ff'],
    ['st_hero_pants', 'Quần siêu nhân', 'bottom', 'pants', '#1d4ed8'], ['st_hero_boots', 'Bốt đỏ', 'shoes', 'boots', '#e63946'],
    ['st_hero_cape', 'Áo choàng đỏ', 'back', 'cape', '#e63946']] },
  { id: 'beach', name: 'Mùa hè rực rỡ', icon: '🏖️', items: [
    ['st_bch_hat', 'Mũ cói đi biển', 'hat', 'sunhat', '#e9c46a'], ['st_bch_top', 'Áo ba lỗ hoa', 'top', 'tank', '#2ec4b6', '🌺'],
    ['st_bch_short', 'Quần đi biển', 'bottom', 'shorts', '#ff9f1c'], ['st_bch_flip', 'Dép xỏ ngón', 'shoes', 'sandal', '#ff006e'],
    ['st_bch_glass', 'Kính bơi biển', 'glasses', 'sun', '#ff006e']] },
  { id: 'school', name: 'Học sinh anime', icon: '🌸', items: [
    ['st_sch_ribbon', 'Nơ to xinh', 'hat', 'bigbow', '#e63946'], ['st_sch_top', 'Áo thủy thủ', 'top', 'sailor', '#ffffff'],
    ['st_sch_skirt', 'Váy xếp ly', 'bottom', 'pleated', '#1d3557'], ['st_sch_shoes', 'Giày học sinh', 'shoes', 'flats', '#3d2c2e'],
    ['st_sch_bag', 'Cặp sách', 'back', 'backpack', '#6d4c41']] },
];
const SET_RARITY = 'e';
