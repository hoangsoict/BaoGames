/* ===================== AVATAR & KHO ĐỒ ===================== */
function shade(hex, amt) {
  if (!hex || hex[0] !== '#') return hex;
  let n = parseInt(hex.slice(1), 16);
  let r = Math.max(0, Math.min(255, (n >> 16) + amt)), g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt)), b = Math.max(0, Math.min(255, (n & 255) + amt));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
let _gid = 0;
const uid = () => 'g' + (++_gid);
const emo = (e, x, y, s) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central">${e}</text>`;
function heartP(cx, cy, s) { return `M${cx} ${cy + s * .9} C${cx - s * 1.7} ${cy - s * .2} ${cx - s * .6} ${cy - s * 1.4} ${cx} ${cy - s * .45} C${cx + s * .6} ${cy - s * 1.4} ${cx + s * 1.7} ${cy - s * .2} ${cx} ${cy + s * .9} Z`; }
function starP(cx, cy, R1, r1) { let p = ''; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r1 : R1; p += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); } return p + 'Z'; }
const RAINBOW = ['#ff595e', '#ff924c', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'];
function gradDef(id, cols, vert = true) { return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}">${cols.map((c, i) => `<stop offset="${i / (cols.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`; }

/* --------- Nhân vật (tự thiết kế, không dùng nhân vật có bản quyền) --------- */
const CHARS = [
  { id: 'ch_girl', name: 'Bé Na', r: 's', skin: '#ffd9bf', kind: 'human', eyes: 'normal' },
  { id: 'ch_boy', name: 'Bé Bin', r: 's', skin: '#f3c39e', kind: 'human', eyes: 'normal' },
  { id: 'ch_su', name: 'Bé Su', r: 'c', skin: '#c98b5e', kind: 'human', eyes: 'normal' },
  { id: 'ch_cat', name: 'Mèo Mướp', r: 'c', skin: '#f6b26b', kind: 'cat', eyes: 'normal' },
  { id: 'ch_bear', name: 'Gấu Nâu', r: 'c', skin: '#b98256', kind: 'bear', eyes: 'normal' },
  { id: 'ch_mi', name: 'Mi-chan (anime)', r: 'r', skin: '#ffe6d5', kind: 'human', eyes: 'anime', iris: '#ff5fa2' },
  { id: 'ch_kai', name: 'Kaito (anime)', r: 'r', skin: '#ffe0c8', kind: 'human', eyes: 'anime', iris: '#3a86ff' },
  { id: 'ch_bunny', name: 'Thỏ Bông', r: 'r', skin: '#fdf3f6', kind: 'bunny', eyes: 'normal' },
  { id: 'ch_fox', name: 'Cáo Lửa', r: 'r', skin: '#f28c3a', kind: 'fox', eyes: 'normal' },
  { id: 'ch_luna', name: 'Luna (anime)', r: 'e', skin: '#fff0e6', kind: 'human', eyes: 'anime', iris: '#9b5de5' },
  { id: 'ch_panda', name: 'Gấu Trúc', r: 'e', skin: '#ffffff', limb: '#33334d', kind: 'panda', eyes: 'panda' },
  { id: 'ch_dino', name: 'Khủng Long Xanh', r: 'e', skin: '#8fd07f', kind: 'dino', eyes: 'normal' },
  { id: 'ch_uni', name: 'Kỳ Lân', r: 'l', skin: '#fff3fb', kind: 'unicorn', eyes: 'anime', iris: '#c77dff' },
  { id: 'ch_dragon', name: 'Rồng Con', r: 'l', skin: '#b79cff', kind: 'dragon', eyes: 'normal' },
];

/* --------- Vật phẩm: [id, tên, nhóm, độ hiếm, mẫu, màu, thêm] --------- */
const ITEM_DEFS = [
  // Tóc
  ['hr_short', 'Tóc ngắn nâu', 'hair', 's', 'short', '#6b4226'], ['hr_long', 'Tóc dài đen', 'hair', 's', 'long', '#2b2118'],
  ['hr_bob', 'Tóc bob nâu', 'hair', 'c', 'bob', '#7a4b2a'], ['hr_pig', 'Tóc hai bím', 'hair', 'c', 'pigtails', '#2b2118', '#ef476f'],
  ['hr_pony', 'Tóc đuôi ngựa', 'hair', 'c', 'ponytail', '#8a5a35'], ['hr_bun', 'Tóc búi củ hành', 'hair', 'c', 'bun', '#2b2118'],
  ['hr_curly', 'Tóc xoăn bồng bềnh', 'hair', 'r', 'curly', '#5a3a22'], ['hr_blonde', 'Tóc dài vàng óng', 'hair', 'r', 'long', '#f2c14e'],
  ['hr_spiky', 'Tóc dựng anime', 'hair', 'r', 'spiky', '#22223b'], ['hr_spiky_or', 'Tóc dựng cam rực', 'hair', 'r', 'spiky', '#ff8c42'],
  ['hr_pig_pk', 'Hai bím hồng anime', 'hair', 'e', 'pigtails', '#ff8fc7', '#ffd166'], ['hr_long_bu', 'Tóc dài xanh biển', 'hair', 'e', 'long', '#4d96ff'],
  ['hr_bob_pu', 'Tóc bob tím mộng mơ', 'hair', 'e', 'bob', '#b388ff'], ['hr_rainbow', 'Tóc cầu vồng', 'hair', 'l', 'long', 'rainbow'],
  // Áo
  ['tp_tee_r', 'Áo phông đỏ', 'top', 's', 'tee', '#ef476f'], ['tp_tee_b', 'Áo phông xanh', 'top', 's', 'tee', '#4cc9f0'],
  ['tp_tee_y', 'Áo phông vàng', 'top', 'c', 'tee', '#ffd166', '⭐'], ['tp_tee_p', 'Áo phông hồng tim', 'top', 'c', 'tee', '#ffafcc', '💗'],
  ['tp_stripe', 'Áo kẻ thủy thủ', 'top', 'c', 'stripe', '#1d3557'], ['tp_tank', 'Áo ba lỗ cam', 'top', 'c', 'tank', '#ff924c'],
  ['tp_hood_g', 'Áo hoodie xanh lá', 'top', 'r', 'hoodie', '#52b788'], ['tp_hood_p', 'Áo hoodie tím', 'top', 'r', 'hoodie', '#9b5de5'],
  ['tp_long_w', 'Áo len trắng', 'top', 'c', 'long', '#f1f1f1', '❄️'], ['tp_cat', 'Áo mèo con', 'top', 'r', 'tee', '#cdb4db', '🐱'],
  ['tp_rainbow', 'Áo len cầu vồng', 'top', 'e', 'rainbow', '#fff'], ['tp_vest', 'Áo vest dạ hội', 'top', 'e', 'vest', '#2b2d42'],
  ['tp_gold', 'Áo choàng vàng hoàng gia', 'top', 'l', 'long', '#f4c430', '👑'],
  // Quần, váy
  ['bt_short', 'Quần short xanh', 'bottom', 's', 'shorts', '#3a86ff'], ['bt_skirt', 'Chân váy hồng', 'bottom', 's', 'skirt', '#ff8fab'],
  ['bt_jeans', 'Quần jean', 'bottom', 'c', 'pants', '#386fa4'], ['bt_khaki', 'Quần short kaki', 'bottom', 'c', 'shorts', '#c9a66b'],
  ['bt_black', 'Quần dài đen', 'bottom', 'c', 'pants', '#3d405b'], ['bt_plaid', 'Váy caro đỏ', 'bottom', 'r', 'pleated', '#d62828'],
  ['bt_tutu', 'Váy xòe ba lê', 'bottom', 'r', 'tutu', '#e0aaff'], ['bt_gold', 'Váy kim tuyến', 'bottom', 'e', 'skirt', '#f4c430', '✨'],
  // Đầm
  ['dr_mint', 'Đầm bạc hà', 'dress', 'c', 'dress', '#95d5b2'], ['dr_pink', 'Đầm hồng nơ', 'dress', 'r', 'dress', '#ff8fab', '🎀'],
  ['dr_lav', 'Đầm oải hương', 'dress', 'r', 'dress', '#c8b6ff'], ['dr_rose', 'Đầm dạ hội hoa hồng', 'dress', 'e', 'gown', '#e63946', '🌹'],
  ['dr_galaxy', 'Đầm dải ngân hà', 'dress', 'l', 'gown', 'galaxy', '✨'],
  // Giày
  ['sh_white', 'Giày thể thao trắng', 'shoes', 's', 'sneaker', '#f8f9fa'], ['sh_red', 'Giày thể thao đỏ', 'shoes', 'c', 'sneaker', '#e63946'],
  ['sh_boot', 'Bốt nâu', 'shoes', 'c', 'boots', '#8d5524'], ['sh_flat', 'Giày búp bê hồng', 'shoes', 'c', 'flats', '#ff8fab'],
  ['sh_rain', 'Ủng đi mưa vàng', 'shoes', 'r', 'boots', '#ffd166'], ['sh_sparkle', 'Giày lấp lánh', 'shoes', 'e', 'flats', '#c77dff', '✨'],
  ['sh_roller', 'Giày trượt patin', 'shoes', 'l', 'roller', '#4cc9f0'],
  // Mũ, kẹp tóc
  ['ht_cap_r', 'Mũ lưỡi trai đỏ', 'hat', 'c', 'cap', '#e63946'], ['ht_cap_b', 'Mũ lưỡi trai xanh', 'hat', 'c', 'cap', '#3a86ff'],
  ['ht_beanie', 'Mũ len xanh lá', 'hat', 'c', 'beanie', '#52b788'], ['ht_bow_r', 'Nơ đỏ', 'hat', 'c', 'bow', '#e63946'],
  ['ht_bow_p', 'Nơ hồng', 'hat', 'c', 'bow', '#ff8fc7'], ['ht_flower', 'Vòng hoa', 'hat', 'r', 'emojirow', '', '🌸🌼🌺🌼🌸'],
  ['ht_catears', 'Bờm tai mèo', 'hat', 'r', 'catears', '#ff8fc7'], ['ht_crown', 'Vương miện vàng', 'hat', 'e', 'crown', '#f4c430'],
  ['ht_witch', 'Mũ phù thủy nhỏ', 'hat', 'e', 'witch', '#7b2cbf'], ['ht_halo', 'Vầng hào quang', 'hat', 'l', 'halo', '#ffd166'],
  // Kính, mặt nạ
  ['gl_round', 'Kính tròn', 'glasses', 'c', 'round', '#2b2d42'], ['gl_sun', 'Kính râm', 'glasses', 'c', 'sun', '#22223b'],
  ['gl_heart', 'Kính trái tim', 'glasses', 'r', 'heart', '#ff4d8d'], ['gl_star', 'Kính ngôi sao', 'glasses', 'r', 'star', '#ffbe0b'],
  // Cổ
  ['nk_scarf', 'Khăn quàng đỏ', 'neck', 'c', 'scarf', '#d62828'], ['nk_bowtie', 'Nơ cổ xanh', 'neck', 'c', 'bowtie', '#3a86ff'],
  ['nk_pearl', 'Vòng ngọc trai', 'neck', 'r', 'pearl', '#fff'], ['nk_medal', 'Huy chương vàng', 'neck', 'e', 'medal', '#f4c430'],
  // Cầm tay / thú cưng
  ['hd_balloon', 'Bóng bay', 'hand', 'c', 'balloon', '#ef476f'], ['hd_lolly', 'Kẹo mút', 'hand', 'c', 'emoji', '', '🍭'],
  ['hd_flower', 'Hoa hướng dương', 'hand', 'c', 'emoji', '', '🌻'], ['hd_book', 'Sách', 'hand', 'c', 'emoji', '', '📚'],
  ['hd_teddy', 'Gấu bông', 'hand', 'r', 'emoji', '', '🧸'], ['hd_icecream', 'Kem ốc quế', 'hand', 'r', 'emoji', '', '🍦'],
  ['hd_puppy', 'Cún cưng', 'hand', 'e', 'pet', '', '🐶'], ['hd_kitty', 'Mèo cưng', 'hand', 'e', 'pet', '', '🐱'],
  ['hd_dragon', 'Rồng cưng', 'hand', 'l', 'pet', '', '🐲'],
  // Sau lưng
  ['bk_bag', 'Ba lô đỏ', 'back', 'c', 'backpack', '#e63946'], ['bk_cape', 'Áo choàng tím', 'back', 'r', 'cape', '#7b2cbf'],
  ['bk_angel', 'Cánh thiên thần', 'back', 'e', 'angel', '#ffffff'], ['bk_butterfly', 'Cánh bướm cầu vồng', 'back', 'l', 'wings', 'rainbow'],
  // Trang điểm
  ['mk_blush_p', 'Má hồng phấn', 'blush', 's', 'blush', '#ff8fab'], ['mk_blush_o', 'Má hồng cam đào', 'blush', 'c', 'blush', '#ffb480'],
  ['mk_blush_r', 'Má hồng đỏ cherry', 'blush', 'r', 'blush', '#ff4d6d'],
  ['mk_lip_p', 'Son hồng', 'lips', 'c', 'lips', '#ff5d8f'], ['mk_lip_c', 'Son cam san hô', 'lips', 'c', 'lips', '#ff7b54'],
  ['mk_lip_r', 'Son đỏ', 'lips', 'r', 'lips', '#d00000'], ['mk_lip_g', 'Son bóng lấp lánh', 'lips', 'e', 'lips', '#ff99c8', 1],
  ['mk_eye_b', 'Phấn mắt xanh', 'eyeshadow', 'c', 'shadow', '#4cc9f0'], ['mk_eye_p', 'Phấn mắt tím', 'eyeshadow', 'r', 'shadow', '#b388ff'],
  ['mk_eye_g', 'Phấn mắt nhũ vàng', 'eyeshadow', 'e', 'shadow', '#f4c430'],
  ['mk_st_heart', 'Hình dán trái tim', 'sticker', 'c', 'sticker', '', '💗'], ['mk_st_star', 'Hình dán ngôi sao', 'sticker', 'c', 'sticker', '', '⭐'],
  ['mk_st_rainbow', 'Hình dán cầu vồng', 'sticker', 'r', 'sticker', '', '🌈'], ['mk_st_spark', 'Kim tuyến lấp lánh', 'sticker', 'r', 'sticker', '', '✨'],
  ['mk_st_bfly', 'Hình dán bướm', 'sticker', 'e', 'sticker', '', '🦋'],
  // Hình nền
  ['bg_class', 'Lớp học', 'bg', 's', 'bg', 'class'], ['bg_park', 'Công viên', 'bg', 'c', 'bg', 'park'],
  ['bg_beach', 'Bãi biển', 'bg', 'r', 'bg', 'beach'], ['bg_candy', 'Xứ sở kẹo ngọt', 'bg', 'r', 'bg', 'candy'],
  ['bg_ocean', 'Đáy đại dương', 'bg', 'r', 'bg', 'ocean'], ['bg_space', 'Vũ trụ', 'bg', 'e', 'bg', 'space'],
  ['bg_castle', 'Lâu đài', 'bg', 'e', 'bg', 'castle'], ['bg_night', 'Đêm đầy sao', 'bg', 'l', 'bg', 'night'],
];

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

const IT = {};
CHARS.forEach(c => IT[c.id] = Object.assign({ cat: 'char' }, c));
ITEM_DEFS.forEach(([id, name, cat, r, t, c, x]) => IT[id] = { id, name, cat, r, t, c, x });
SETS.forEach(s => s.items.forEach(([id, name, cat, t, c, x]) => IT[id] = { id, name, cat, r: SET_RARITY, t, c, x, set: s.id }));
const SET_BY_ID = Object.fromEntries(SETS.map(s => [s.id, s]));
const STARTER = Object.values(IT).filter(i => i.r === 's').map(i => i.id);
const DROP_POOL = Object.values(IT).filter(i => i.r !== 's' && !i.set);
const RAR = { s: { n: 'Khởi đầu', col: '#8d99ae' }, c: { n: 'Thường', col: '#6c757d' }, r: { n: 'Hiếm', col: '#3a86ff' }, e: { n: 'Sử thi', col: '#9b5de5' }, l: { n: 'Huyền thoại', col: '#f4a100' } };
const SLOTS = ['char', 'hair', 'hat', 'glasses', 'top', 'bottom', 'dress', 'shoes', 'neck', 'hand', 'back', 'blush', 'lips', 'eyeshadow', 'sticker', 'bg'];
const REQUIRED = ['char', 'top', 'bottom', 'shoes', 'bg'];

/* --------- Vẽ từng phần --------- */
const BGS = {
  class: { a: '#fff3d6', b: '#ffe4a8', g: '#c98d5b', extra: '<rect x="30" y="30" width="140" height="70" rx="6" fill="#2d6a4f" stroke="#8d5524" stroke-width="5"/><text x="100" y="72" font-size="22" fill="#fff" text-anchor="middle" font-family="Baloo 2,sans-serif">1+1=2</text>', deco: [['📚', 26, 228, 22], ['🖍️', 176, 228, 20]] },
  park: { a: '#a8dcff', b: '#e6f7ff', g: '#8fd07f', deco: [['☀️', 170, 30, 30], ['☁️', 40, 42, 30], ['🌳', 24, 205, 54], ['🌷', 178, 262, 22], ['🌼', 20, 275, 18]] },
  beach: { a: '#7cc8ff', b: '#d8f3ff', g: '#ffe3a3', extra: '<rect x="0" y="222" width="200" height="22" fill="#4cc9f0"/>', deco: [['☀️', 168, 30, 30], ['🌴', 24, 200, 56], ['⛱️', 176, 238, 30], ['🐚', 30, 282, 18]] },
  candy: { a: '#ffd6ec', b: '#fff6fb', g: '#ffc2dc', deco: [['🍭', 24, 210, 36], ['🧁', 178, 258, 26], ['🍬', 30, 60, 22], ['🍩', 172, 60, 26], ['🍫', 22, 280, 18]] },
  ocean: { a: '#2a9df4', b: '#9be2ff', g: '#f2d49b', deco: [['🐠', 30, 60, 28], ['🐙', 176, 230, 30], ['🫧', 170, 70, 20], ['🫧', 160, 110, 14], ['🪸', 22, 245, 30], ['🐚', 180, 282, 18]] },
  space: { a: '#14143a', b: '#3a2d6b', g: '#2b2257', deco: [['🪐', 170, 40, 34], ['⭐', 30, 40, 16], ['✨', 40, 120, 16], ['🌙', 26, 200, 26], ['⭐', 176, 160, 12], ['🚀', 176, 250, 28]] },
  castle: { a: '#ffd6e8', b: '#fff0f7', g: '#bde0a8', deco: [['🏰', 26, 200, 52], ['🌈', 168, 44, 36], ['🦄', 178, 252, 26], ['🌸', 24, 278, 18]] },
  night: { a: '#0b1636', b: '#2e3c78', g: '#1f2c55', deco: [['🌙', 168, 36, 32], ['⭐', 30, 40, 14], ['✨', 60, 20, 12], ['⭐', 150, 90, 10], ['🦉', 24, 220, 30], ['🌟', 30, 120, 14], ['🏮', 178, 250, 26]] },
};
function drawBg(it) {
  const b = BGS[it.c], id = uid();
  return gradDef(id, [b.a, b.b]) + `<rect width="200" height="300" fill="url(#${id})"/>` + (b.extra || '') +
    `<rect y="244" width="200" height="56" fill="${b.g}"/>` + b.deco.map(([e, x, y, s]) => emo(e, x, y, s)).join('');
}
function fillOf(c, vert = true) { // trả về [defs, fill]
  if (c === 'rainbow') { const id = uid(); return [gradDef(id, RAINBOW, vert), `url(#${id})`]; }
  if (c === 'galaxy') { const id = uid(); return [gradDef(id, ['#240046', '#5a189a', '#9d4edd', '#4cc9f0']), `url(#${id})`]; }
  return ['', c];
}
const BANGS = 'M50 96 Q46 36 100 34 Q154 36 150 96 Q146 66 130 56 Q120 72 100 62 Q80 72 70 56 Q54 66 50 96 Z';
function drawHair(it, part) {
  const [defs, c] = fillOf(it.c); const t = it.t;
  if (part === 'back') {
    if (t === 'long') return defs + `<path d="M48 92 Q44 34 100 32 Q156 34 152 92 L158 180 Q130 192 100 186 Q70 192 42 180 Z" fill="${c}"/>`;
    if (t === 'bob') return defs + `<path d="M46 92 Q44 34 100 32 Q156 34 154 92 L154 134 Q100 148 46 134 Z" fill="${c}"/>`;
    if (t === 'pigtails') return `<ellipse cx="36" cy="124" rx="17" ry="26" fill="${c}"/><ellipse cx="164" cy="124" rx="17" ry="26" fill="${c}"/>`;
    if (t === 'bun') return `<circle cx="100" cy="34" r="22" fill="${c}"/>`;
    if (t === 'ponytail') return `<path d="M128 46 Q182 60 172 150 Q166 172 152 156 Q164 92 122 64 Z" fill="${c}"/>`;
    if (t === 'curly') { let s = ''; for (let a = 150; a <= 390; a += 30) { const r = a * Math.PI / 180; s += `<circle cx="${100 + 52 * Math.cos(r)}" cy="${96 + 52 * Math.sin(r)}" r="17" fill="${c}"/>`; } return s; }
    return '';
  }
  if (t === 'short') return defs + `<path d="M50 92 Q48 32 100 32 Q152 32 150 92 Q144 62 124 56 Q104 68 84 56 Q60 60 50 92 Z" fill="${c}"/>`;
  if (t === 'spiky') return `<path d="M48 94 L50 52 L62 60 L64 28 L80 46 L92 16 L104 42 L118 18 L124 46 L140 30 L140 58 L154 52 L152 94 Q142 64 100 64 Q58 64 48 94 Z" fill="${c}"/>`;
  if (t === 'curly') { let s = ''; for (let a = 195; a <= 345; a += 25) { const r = a * Math.PI / 180; s += `<circle cx="${100 + 46 * Math.cos(r)}" cy="${84 + 46 * Math.sin(r)}" r="15" fill="${c}"/>`; } return s; }
  let s = defs + `<path d="${BANGS}" fill="${c}"/>`;
  if (t === 'pigtails') s += `<circle cx="47" cy="106" r="6" fill="${it.x || '#ef476f'}"/><circle cx="153" cy="106" r="6" fill="${it.x || '#ef476f'}"/>`;
  if (t === 'ponytail') s += `<circle cx="132" cy="52" r="6" fill="#ef476f"/>`;
  if (it.set === 'ice') s += emo('✨', 70, 46, 14);
  return s;
}
function drawHat(it) {
  const c = it.c, d = shade(c, -35);
  switch (it.t) {
    case 'cap': return `<path d="M52 64 Q54 24 100 24 Q146 24 148 64 Z" fill="${c}"/><path d="M96 58 L170 62 Q166 72 96 68 Z" fill="${d}"/><circle cx="100" cy="25" r="4" fill="${d}"/>`;
    case 'beanie': return `<path d="M50 70 Q50 20 100 20 Q150 20 150 70 Z" fill="${c}"/><rect x="48" y="60" width="104" height="14" rx="7" fill="${d}"/><circle cx="100" cy="18" r="10" fill="#fff"/>`;
    case 'bow': return `<path d="M132 44 L110 28 L112 60 Z" fill="${c}"/><path d="M132 44 L154 28 L152 60 Z" fill="${c}"/><circle cx="132" cy="44" r="7" fill="${d}"/>`;
    case 'bigbow': return `<path d="M100 36 L66 16 L68 56 Z" fill="${c}"/><path d="M100 36 L134 16 L132 56 Z" fill="${c}"/><circle cx="100" cy="36" r="9" fill="${d}"/>`;
    case 'crown': return `<path d="M66 52 L70 14 L86 34 L100 8 L114 34 L130 14 L134 52 Z" fill="${c}" stroke="${d}" stroke-width="2"/><circle cx="100" cy="40" r="5" fill="#e63946"/><circle cx="82" cy="44" r="4" fill="#3a86ff"/><circle cx="118" cy="44" r="4" fill="#2ec27e"/>`;
    case 'tiara': return `<path d="M72 46 L80 28 L90 38 L100 16 L110 38 L120 28 L128 46 Z" fill="${c}" stroke="#fff" stroke-width="2"/><path d="${starP(100, 28, 6, 3)}" fill="#fff"/>`;
    case 'emojirow': return `<text x="100" y="40" font-size="20" text-anchor="middle" dominant-baseline="central" letter-spacing="-2">${it.x}</text>`;
    case 'catears': return `<path d="M58 70 Q100 20 142 70" fill="none" stroke="${d}" stroke-width="5"/><path d="M60 58 L62 24 L86 44 Z" fill="${c}"/><path d="M140 58 L138 24 L114 44 Z" fill="${c}"/><path d="M66 50 L67 34 L78 44 Z" fill="#fff" opacity=".6"/><path d="M134 50 L133 34 L122 44 Z" fill="#fff" opacity=".6"/>`;
    case 'witch': return `<path d="M60 50 L106 0 L140 50 Z" fill="${c}"/><ellipse cx="100" cy="50" rx="62" ry="10" fill="${d}"/><rect x="66" y="38" width="68" height="8" fill="#ffd166"/>` + emo('⭐', 108, 24, 14);
    case 'halo': return `<ellipse cx="100" cy="20" rx="32" ry="8" fill="none" stroke="${c}" stroke-width="6"/>`;
    case 'sunhat': return `<ellipse cx="100" cy="50" rx="74" ry="15" fill="${c}"/><path d="M60 50 Q62 14 100 14 Q138 14 140 50 Z" fill="${c}"/><rect x="61" y="38" width="78" height="9" fill="#e63946"/>` + emo('🌺', 132, 40, 16);
    case 'pirate': return `<path d="M40 56 Q100 -4 160 56 Q100 40 40 56 Z" fill="${c}"/>` + emo('☠️', 100, 30, 18);
    case 'helmet': return `<circle cx="100" cy="88" r="62" fill="#cfe8ff" opacity=".35" stroke="${c}" stroke-width="7"/><path d="M62 52 Q80 34 104 32" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/><rect x="88" y="20" width="24" height="10" rx="4" fill="#adb5bd"/>`;
    case 'ninja': return `<path d="M48 86 Q48 34 100 34 Q152 34 152 86 Z" fill="${c}"/><path d="M50 104 Q100 110 150 104 Q148 142 100 142 Q52 142 50 104 Z" fill="${c}"/><rect x="48" y="70" width="104" height="9" fill="${shade(c, 40)}"/><path d="M150 74 L172 64 L168 86 Z" fill="${shade(c, 40)}"/>`;
  }
  return '';
}
function drawGlasses(it) {
  const c = it.c;
  switch (it.t) {
    case 'round': return `<circle cx="82" cy="94" r="13" fill="#fff" fill-opacity=".15" stroke="${c}" stroke-width="3.5"/><circle cx="118" cy="94" r="13" fill="#fff" fill-opacity=".15" stroke="${c}" stroke-width="3.5"/><path d="M95 93 Q100 89 105 93" stroke="${c}" stroke-width="3" fill="none"/>`;
    case 'sun': return `<rect x="66" y="84" width="30" height="20" rx="8" fill="${c}"/><rect x="104" y="84" width="30" height="20" rx="8" fill="${c}"/><rect x="94" y="89" width="12" height="4" fill="${c}"/><rect x="70" y="87" width="8" height="4" rx="2" fill="#fff" opacity=".5"/>`;
    case 'heart': return `<path d="${heartP(82, 94, 12)}" fill="${c}"/><path d="${heartP(118, 94, 12)}" fill="${c}"/><rect x="94" y="90" width="12" height="3" fill="${c}"/>`;
    case 'star': return `<path d="${starP(82, 94, 16, 8)}" fill="${c}"/><path d="${starP(118, 94, 16, 8)}" fill="${c}"/><rect x="94" y="90" width="12" height="3" fill="${c}"/>`;
    case 'mask': return `<path fill-rule="evenodd" d="M56 84 Q100 74 144 84 L144 104 Q100 98 56 104 Z M73 94 a9 7 0 1 0 18 0 a9 7 0 1 0 -18 0 Z M109 94 a9 7 0 1 0 18 0 a9 7 0 1 0 -18 0 Z" fill="${c}"/>`;
  }
  return '';
}
function drawTop(it) {
  const [defs, c] = fillOf(it.c), d = shade(it.c, -30);
  const torso = `<path d="M70 134 Q100 127 130 134 L132 199 L68 199 Z" fill="${c}"/>`;
  const sShort = `<rect x="51" y="135" width="25" height="28" rx="9" fill="${c}"/><rect x="124" y="135" width="25" height="28" rx="9" fill="${c}"/>`;
  const sLong = `<rect x="52" y="135" width="22" height="61" rx="10" fill="${c}"/><rect x="126" y="135" width="22" height="61" rx="10" fill="${c}"/>`;
  const collar = `<path d="M88 132 Q100 142 112 132" stroke="${d}" stroke-width="3" fill="none"/>`;
  const em = it.x ? emo(it.x, 100, 170, 22) : '';
  switch (it.t) {
    case 'tee': return sShort + torso + collar + em;
    case 'long': return sLong + torso + collar + em;
    case 'tank': return torso.replace('M70 134', 'M74 136') + `<rect x="78" y="128" width="8" height="10" fill="${c}"/><rect x="114" y="128" width="8" height="10" fill="${c}"/>` + em;
    case 'stripe': return `<rect x="51" y="135" width="25" height="28" rx="9" fill="#fff"/><rect x="124" y="135" width="25" height="28" rx="9" fill="#fff"/><path d="M70 134 Q100 127 130 134 L132 199 L68 199 Z" fill="#fff"/>` + [146, 160, 174, 188].map(y => `<rect x="69" y="${y}" width="62" height="6" fill="${c}"/>`).join('') + `<rect x="52" y="148" width="23" height="5" fill="${c}"/><rect x="125" y="148" width="23" height="5" fill="${c}"/>`;
    case 'hoodie': return `<ellipse cx="100" cy="134" rx="30" ry="9" fill="${d}"/>` + sLong + torso + `<rect x="80" y="172" width="40" height="18" rx="6" fill="${d}"/><line x1="94" y1="136" x2="93" y2="156" stroke="#fff" stroke-width="2.5"/><line x1="106" y1="136" x2="107" y2="156" stroke="#fff" stroke-width="2.5"/>`;
    case 'rainbow': { const id = uid(); return gradDef(id, RAINBOW) + sLong.replace(/fill="[^"]+"/g, `fill="url(#${id})"`) + torso.replace(/fill="[^"]+"/, `fill="url(#${id})"`) + collar; }
    case 'vest': return `<rect x="52" y="135" width="22" height="61" rx="10" fill="#fff"/><rect x="126" y="135" width="22" height="61" rx="10" fill="#fff"/><path d="M70 134 Q100 127 130 134 L132 199 L68 199 Z" fill="#fff"/><path d="M70 134 L96 134 L100 199 L68 199 Z" fill="${c}"/><path d="M130 134 L104 134 L100 199 L132 199 Z" fill="${c}"/><path d="M90 136 L100 142 L110 136 L110 148 L100 142 L90 148 Z" fill="#e63946"/>`;
    case 'sailor': return sShort.replace(/fill="[^"]+"/g, 'fill="#fff"') + `<path d="M70 134 Q100 127 130 134 L132 199 L68 199 Z" fill="#fff"/><path d="M72 132 L100 160 L128 132 L134 150 L100 168 L66 150 Z" fill="#1d3557"/><path d="M92 158 L100 176 L108 158 Z" fill="#e63946"/>`;
    case 'astro': return sLong + torso + `<rect x="84" y="150" width="32" height="26" rx="4" fill="#dee2e6" stroke="#adb5bd" stroke-width="2"/><circle cx="92" cy="158" r="3" fill="#e63946"/><circle cx="100" cy="158" r="3" fill="#2ec27e"/><circle cx="108" cy="158" r="3" fill="#3a86ff"/><rect x="89" y="166" width="22" height="4" fill="#adb5bd"/>` + emo('🚀', 120, 142, 10);
    case 'ninja': return sLong + torso + `<path d="M80 132 L100 160 L120 132" stroke="${shade(c, 40)}" stroke-width="5" fill="none"/><rect x="68" y="184" width="64" height="9" fill="#e9c46a"/>`;
    case 'hero': return sLong + torso + `<rect x="68" y="186" width="64" height="9" fill="#ffd166"/><path d="M104 144 L90 168 L100 168 L94 184 L112 158 L102 158 L108 144 Z" fill="#ffd166"/>`;
    case 'pirate': return `<rect x="52" y="135" width="22" height="61" rx="10" fill="#fff"/><rect x="126" y="135" width="22" height="61" rx="10" fill="#fff"/><path d="M70 134 Q100 127 130 134 L132 199 L68 199 Z" fill="#fff"/>` + [148, 164, 180].map(y => `<rect x="69" y="${y}" width="62" height="6" fill="${c}"/>`).join('') + `<path d="M70 134 L90 134 L84 199 L68 199 Z" fill="#22223b"/><path d="M130 134 L110 134 L116 199 L132 199 Z" fill="#22223b"/>`;
  }
  return sShort + torso;
}
function drawBottom(it) {
  const [defs, c] = fillOf(it.c), d = shade(it.c, -30);
  switch (it.t) {
    case 'shorts': return `<path d="M73 188 L127 188 L129 224 L103 224 L100 208 L97 224 L71 224 Z" fill="${c}"/>`;
    case 'pants': return `<path d="M74 188 L126 188 L124 257 L102 257 L100 212 L98 257 L76 257 Z" fill="${c}"/>`;
    case 'skirt': return `<path d="M72 186 L128 186 L142 232 L58 232 Z" fill="${c}"/>` + (it.x ? emo(it.x, 84, 214, 12) + emo(it.x, 116, 222, 12) : '');
    case 'pleated': return `<path d="M72 186 L128 186 L142 232 L58 232 Z" fill="${c}"/>` + [80, 92, 104, 116].map((x, i) => `<line x1="${x + 2}" y1="190" x2="${x - 10 + i * 8}" y2="232" stroke="${d}" stroke-width="2"/>`).join('') + (it.id === 'bt_plaid' ? `<line x1="64" y1="214" x2="136" y2="214" stroke="#fff" stroke-width="2" opacity=".6"/>` : '');
    case 'tutu': return `<path d="M70 186 L130 186 L150 222 L138 214 L128 226 L116 214 L104 228 L92 214 L80 226 L68 214 L50 222 Z" fill="${c}"/><path d="M72 186 L128 186 L140 210 L60 210 Z" fill="${shade(it.c, 20)}"/>`;
  }
  return '';
}
function drawDress(it) {
  const [defs, c] = fillOf(it.c), d = shade(it.c === 'galaxy' ? '#5a189a' : it.c, -30);
  const sl = `<circle cx="61" cy="143" r="13" fill="${c}"/><circle cx="139" cy="143" r="13" fill="${c}"/>`;
  const bod = `<path d="M70 134 Q100 127 130 134 L128 186 L72 186 Z" fill="${c}"/>`;
  if (it.t === 'gown') return defs + sl + bod + `<path d="M72 180 L128 180 L156 262 Q100 272 44 262 Z" fill="${c}"/><path d="M72 182 Q100 196 128 182" stroke="${d}" stroke-width="4" fill="none"/>` + (it.x ? emo(it.x, 86, 226, 14) + emo(it.x, 118, 244, 14) + emo(it.x, 100, 160, 14) : '');
  return defs + sl + bod + `<path d="M72 180 L128 180 L148 242 L52 242 Z" fill="${c}"/><path d="M72 182 Q100 194 128 182" stroke="${d}" stroke-width="4" fill="none"/>` + (it.x ? emo(it.x, 100, 156, 18) : '');
}
function drawShoes(it) {
  const c = it.c, d = shade(c, -40); let s = '';
  for (const x of [88, 112]) {
    if (it.t === 'sneaker') s += `<path d="M${x - 13} 270 Q${x - 13} 252 ${x} 252 Q${x + 15} 254 ${x + 15} 270 Z" fill="${c}"/><rect x="${x - 14}" y="266" width="30" height="6" rx="3" fill="${d}"/><line x1="${x - 4}" y1="258" x2="${x + 6}" y2="258" stroke="${d}" stroke-width="2"/>`;
    else if (it.t === 'boots') s += `<rect x="${x - 11}" y="232" width="22" height="34" rx="5" fill="${c}"/><path d="M${x - 12} 270 Q${x - 12} 258 ${x} 258 Q${x + 15} 260 ${x + 15} 270 Z" fill="${c}"/><rect x="${x - 12}" y="267" width="28" height="5" rx="2" fill="${d}"/>`;
    else if (it.t === 'flats') s += `<ellipse cx="${x + 1}" cy="265" rx="14" ry="7" fill="${c}"/><circle cx="${x + 1}" cy="262" r="3" fill="${d}"/>` + (it.x ? emo(it.x, x + 1, 262, 9) : '');
    else if (it.t === 'sandal') s += `<ellipse cx="${x + 1}" cy="268" rx="14" ry="5" fill="${c}"/><path d="M${x - 8} 266 L${x + 1} 258 L${x + 10} 266" stroke="${c}" stroke-width="3" fill="none"/>`;
    else if (it.t === 'roller') s += `<path d="M${x - 13} 266 Q${x - 13} 248 ${x} 248 Q${x + 15} 250 ${x + 15} 266 Z" fill="${c}"/><rect x="${x - 14}" y="264" width="30" height="5" fill="${d}"/><circle cx="${x - 7}" cy="274" r="5" fill="#ffd166"/><circle cx="${x + 9}" cy="274" r="5" fill="#ffd166"/>`;
  }
  return s;
}
function drawNeck(it) {
  const c = it.c, d = shade(c, -35);
  switch (it.t) {
    case 'scarf': return `<path d="M70 128 Q100 144 130 128 L130 142 Q100 156 70 142 Z" fill="${c}"/><rect x="112" y="140" width="14" height="30" rx="4" fill="${d}"/>`;
    case 'bowtie': return `<path d="M100 138 L84 130 L84 146 Z" fill="${c}"/><path d="M100 138 L116 130 L116 146 Z" fill="${c}"/><circle cx="100" cy="138" r="4" fill="${d}"/>`;
    case 'pearl': { let s = ''; for (let i = 0; i <= 10; i++) { const x = 76 + i * 4.8, y = 134 + Math.sin(i / 10 * Math.PI) * 14; s += `<circle cx="${x}" cy="${y}" r="3.4" fill="#fff" stroke="#ddd"/>`; } return s; }
    case 'medal': return `<path d="M86 130 L100 160 L114 130" stroke="#3a86ff" stroke-width="6" fill="none"/><circle cx="100" cy="166" r="11" fill="${c}" stroke="${d}" stroke-width="2"/>` + emo('⭐', 100, 166, 10);
  }
  return '';
}
function drawHand(it) {
  if (it.t === 'balloon') return `<line x1="137" y1="198" x2="164" y2="96" stroke="#555" stroke-width="1.5"/><ellipse cx="166" cy="74" rx="20" ry="24" fill="${it.c}"/><ellipse cx="159" cy="64" rx="5" ry="8" fill="#fff" opacity=".5"/>`;
  if (it.t === 'wand') return `<line x1="137" y1="204" x2="158" y2="150" stroke="${shade(it.c, -30)}" stroke-width="4" stroke-linecap="round"/>` + emo(it.x, 160, 142, 24);
  if (it.t === 'pet') return emo(it.x, 160, 238, 36);
  return emo(it.x, 146, 204, 30);
}
function drawBack(it, part) {
  const [defs, c] = fillOf(it.c, false);
  if (part === 'back') {
    switch (it.t) {
      case 'backpack': return `<rect x="58" y="140" width="84" height="60" rx="14" fill="${it.c}"/>`;
      case 'cape': return `<path d="M70 130 L36 258 Q100 272 164 258 L130 130 Z" fill="${c}"/>`;
      case 'wings': return defs + `<ellipse cx="54" cy="150" rx="40" ry="26" fill="${c}" opacity=".85" transform="rotate(-25 54 150)"/><ellipse cx="146" cy="150" rx="40" ry="26" fill="${c}" opacity=".85" transform="rotate(25 146 150)"/><ellipse cx="60" cy="192" rx="26" ry="16" fill="${c}" opacity=".75" transform="rotate(20 60 192)"/><ellipse cx="140" cy="192" rx="26" ry="16" fill="${c}" opacity=".75" transform="rotate(-20 140 192)"/>`;
      case 'angel': { let s = ''; for (let i = 0; i < 4; i++) s += `<ellipse cx="${56 - i * 6}" cy="${142 + i * 12}" rx="${34 - i * 4}" ry="10" fill="#fff" stroke="#e5e5e5" transform="rotate(-20 ${56 - i * 6} ${142 + i * 12})"/><ellipse cx="${144 + i * 6}" cy="${142 + i * 12}" rx="${34 - i * 4}" ry="10" fill="#fff" stroke="#e5e5e5" transform="rotate(20 ${144 + i * 6} ${142 + i * 12})"/>`; return s; }
      case 'jetpack': return `<rect x="46" y="140" width="22" height="52" rx="10" fill="${c}"/><rect x="132" y="140" width="22" height="52" rx="10" fill="${c}"/>` + emo('🔥', 57, 204, 16) + emo('🔥', 143, 204, 16);
    }
    return '';
  }
  if (it.t === 'backpack') return `<rect x="72" y="134" width="7" height="52" rx="3" fill="${shade(it.c, -30)}"/><rect x="121" y="134" width="7" height="52" rx="3" fill="${shade(it.c, -30)}"/>`;
  if (it.t === 'cape') return `<circle cx="78" cy="136" r="5" fill="#ffd166"/><circle cx="122" cy="136" r="5" fill="#ffd166"/>`;
  return '';
}
function drawEars(ch) {
  const c = ch.skin, d = shade(c, -30), k = ch.kind;
  if (k === 'human') return `<circle cx="51" cy="94" r="9" fill="${c}"/><circle cx="149" cy="94" r="9" fill="${c}"/>`;
  if (k === 'cat' || k === 'fox') { const tip = k === 'fox' ? '#fff' : '#ffafcc'; return `<path d="M54 70 L58 22 L94 46 Z" fill="${c}"/><path d="M146 70 L142 22 L106 46 Z" fill="${c}"/><path d="M62 58 L64 34 L84 48 Z" fill="${tip}"/><path d="M138 58 L136 34 L116 48 Z" fill="${tip}"/>`; }
  if (k === 'bunny') return `<ellipse cx="78" cy="22" rx="12" ry="36" fill="${c}" transform="rotate(-10 78 22)"/><ellipse cx="122" cy="22" rx="12" ry="36" fill="${c}" transform="rotate(10 122 22)"/><ellipse cx="78" cy="24" rx="6" ry="26" fill="#ffc8dd" transform="rotate(-10 78 24)"/><ellipse cx="122" cy="24" rx="6" ry="26" fill="#ffc8dd" transform="rotate(10 122 24)"/>`;
  if (k === 'bear' || k === 'panda') { const e = k === 'panda' ? ch.limb : c; return `<circle cx="60" cy="48" r="17" fill="${e}"/><circle cx="140" cy="48" r="17" fill="${e}"/>` + (k === 'bear' ? `<circle cx="60" cy="48" r="9" fill="${d}"/><circle cx="140" cy="48" r="9" fill="${d}"/>` : ''); }
  if (k === 'unicorn') return `<path d="M62 56 L64 26 L84 44 Z" fill="${c}"/><path d="M138 56 L136 26 L116 44 Z" fill="${c}"/>`;
  if (k === 'dino') { let s = ''; for (const [x, y, r] of [[64, 52, -40], [82, 40, -15], [100, 36, 0], [118, 40, 15], [136, 52, 40]]) s += `<path d="M${x - 9} ${y + 8} L${x} ${y - 14} L${x + 9} ${y + 8} Z" fill="${shade(c, -45)}" transform="rotate(${r} ${x} ${y})"/>`; return s; }
  if (k === 'dragon') return `<path d="M70 50 Q60 20 74 14 Q72 34 84 44 Z" fill="#ffd166"/><path d="M130 50 Q140 20 126 14 Q128 34 116 44 Z" fill="#ffd166"/><path d="M48 90 L36 76 L52 80 Z" fill="${d}"/><path d="M152 90 L164 76 L148 80 Z" fill="${d}"/>`;
  return '';
}
function drawTail(ch) {
  const c = ch.skin, k = ch.kind;
  if (k === 'cat') return `<path d="M124 196 Q170 196 164 150" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  if (k === 'fox') return `<path d="M120 196 Q178 210 172 150 Q150 170 120 180 Z" fill="${c}"/><path d="M168 158 Q174 150 172 146 Q160 156 160 160 Z" fill="#fff"/>`;
  if (k === 'dino' || k === 'dragon') return `<path d="M118 190 Q170 200 180 236 Q150 214 118 210 Z" fill="${c}"/>`;
  if (k === 'unicorn') return `<path d="M124 192 Q168 200 164 236" stroke="#c77dff" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M128 196 Q162 206 156 236" stroke="#ffafcc" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  if (k === 'bunny' || k === 'bear' || k === 'panda') return `<circle cx="128" cy="200" r="10" fill="${k === 'panda' ? ch.limb : c}"/>`;
  return '';
}
function drawFace(ch, o) {
  const k = ch.kind, c = ch.skin; let s = '';
  if (k === 'panda') s += `<ellipse cx="80" cy="95" rx="12" ry="15" fill="${ch.limb}" transform="rotate(20 80 95)"/><ellipse cx="120" cy="95" rx="12" ry="15" fill="${ch.limb}" transform="rotate(-20 120 95)"/>`;
  if (k === 'bear' || k === 'fox' || k === 'panda' || k === 'dino' || k === 'dragon') s += `<ellipse cx="100" cy="114" rx="17" ry="12" fill="${k === 'bear' ? shade(c, 40) : k === 'fox' ? '#fff3e6' : k === 'panda' ? '#fff' : shade(c, 30)}"/>`;
  if (k === 'unicorn') s += `<ellipse cx="100" cy="116" rx="18" ry="11" fill="#ffe5f1"/>`;
  if (o.eyeshadow) s += `<ellipse cx="82" cy="86" rx="11" ry="6" fill="${o.eyeshadow.c}" opacity=".65"/><ellipse cx="118" cy="86" rx="11" ry="6" fill="${o.eyeshadow.c}" opacity=".65"/>`;
  for (const [x, flip] of [[82, -1], [118, 1]]) {
    if (ch.eyes === 'anime') s += `<ellipse cx="${x}" cy="94" rx="9" ry="12" fill="#2b2d42"/><ellipse cx="${x}" cy="96" rx="7" ry="9" fill="${ch.iris}"/><circle cx="${x + 3}" cy="89" r="3.6" fill="#fff"/><circle cx="${x - 3}" cy="100" r="1.8" fill="#fff"/><path d="M${x - 11} ${84 + (flip < 0 ? 2 : 0)} Q${x} 78 ${x + 11} ${84 + (flip > 0 ? 2 : 0)}" stroke="#2b2d42" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    else if (ch.eyes === 'panda') s += `<circle cx="${x}" cy="95" r="6" fill="#fff"/><circle cx="${x}" cy="96" r="3.5" fill="#2b2d42"/>`;
    else s += `<circle cx="${x}" cy="95" r="6" fill="#2b2d42"/><circle cx="${x + 2}" cy="92" r="2" fill="#fff"/>`;
  }
  if (k === 'cat') s += `<path d="M96 106 L104 106 L100 111 Z" fill="#ff8fab"/><path d="M60 108 L82 110 M60 116 L82 114 M140 108 L118 110 M140 116 L118 114" stroke="#7a5230" stroke-width="1.5"/>`;
  else if (k !== 'human') s += `<ellipse cx="100" cy="107" rx="5.5" ry="4" fill="#2b2d42"/>`;
  if (o.blush) s += `<ellipse cx="71" cy="111" rx="10" ry="6" fill="${o.blush.c}" opacity=".6"/><ellipse cx="129" cy="111" rx="10" ry="6" fill="${o.blush.c}" opacity=".6"/>`;
  if (o.lips) s += `<path d="M90 117 Q100 128 110 117 Q100 121 90 117 Z" fill="${o.lips.c}"/>` + (o.lips.x ? `<ellipse cx="96" cy="120" rx="3" ry="1.5" fill="#fff" opacity=".8"/>` : '');
  else s += `<path d="M92 117 Q100 125 108 117" stroke="#a63d40" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (o.sticker) s += emo(o.sticker.x, 132, 124, 13);
  return s;
}

/* outfit: { slot: itemId } */
function avatarSVG(outfit, mode = 'full') {
  _gid = _gid > 1e6 ? 0 : _gid;
  const o = {}; for (const k of SLOTS) if (outfit[k] && IT[outfit[k]]) o[k] = IT[outfit[k]];
  const ch = o.char || IT.ch_girl, skin = ch.skin, limb = ch.limb || skin;
  const face = mode === 'face';
  let s = '';
  if (!face && o.bg) s += drawBg(o.bg);
  if (!face && o.back) s += drawBack(o.back, 'back');
  if (o.hair) s += drawHair(o.hair, 'back');
  if (!face) {
    s += drawTail(ch);
    if (ch.kind === 'dragon') s += `<path d="M70 150 L30 120 L40 160 L24 168 L64 176 Z" fill="${shade(skin, -30)}"/><path d="M130 150 L170 120 L160 160 L176 168 L136 176 Z" fill="${shade(skin, -30)}"/>`;
    s += `<rect x="80" y="194" width="16" height="66" rx="7" fill="${limb}"/><rect x="104" y="194" width="16" height="66" rx="7" fill="${limb}"/><ellipse cx="88" cy="263" rx="11" ry="6" fill="${limb}"/><ellipse cx="112" cy="263" rx="11" ry="6" fill="${limb}"/>`;
    s += `<rect x="54" y="138" width="18" height="60" rx="9" fill="${limb}"/><rect x="128" y="138" width="18" height="60" rx="9" fill="${limb}"/><path d="M72 134 Q100 128 128 134 L130 199 L70 199 Z" fill="${skin}"/>`;
    if (o.dress) s += drawDress(o.dress);
    else { if (o.bottom) s += drawBottom(o.bottom); if (o.top) s += drawTop(o.top); }
    if (o.shoes) s += drawShoes(o.shoes);
    if (o.neck) s += drawNeck(o.neck);
    s += `<circle cx="63" cy="200" r="9" fill="${limb}"/><circle cx="137" cy="200" r="9" fill="${limb}"/>`;
    if (o.back) s += drawBack(o.back, 'front');
    if (o.hand) s += drawHand(o.hand);
  }
  s += drawEars(ch) + `<circle cx="100" cy="88" r="50" fill="${skin}"/>` + drawFace(ch, o);
  if (o.glasses) s += drawGlasses(o.glasses);
  if (o.hair) s += drawHair(o.hair, 'front');
  if (ch.kind === 'unicorn') s += `<path d="M92 42 L100 2 L108 42 Z" fill="#ffd166" stroke="#f4a100" stroke-width="2"/><path d="M95 30 L105 26 M94 20 L104 16" stroke="#f4a100" stroke-width="2"/>`;
  if (o.hat) s += drawHat(o.hat);
  const vb = face ? '30 -2 140 148' : '0 0 200 300';
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" font-family="'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji',sans-serif">${s}</svg>`;
}

/* Khi chọn đồ mới: cập nhật outfit hợp lệ */
function equip(outfit, id) {
  const it = IT[id]; const o = Object.assign({}, outfit); const slot = it.cat;
  if (o[slot] === id && !REQUIRED.includes(slot)) { delete o[slot]; return o; } // bấm lại để tháo
  o[slot] = id;
  return o;
}
// Mặc thử: dùng cho hình thu nhỏ
function previewWith(outfit, id) {
  const it = IT[id]; const o = Object.assign({}, outfit, { [it.cat]: id });
  if (it.cat === 'top' || it.cat === 'bottom') delete o.dress;
  return o;
}

/* ===================== HỘP QUÀ ===================== */
const BOXES = [
  { id: 'wood', name: 'Hộp Gỗ', icon: '🎁', cost: 60, rolls: 1, odds: { c: .72, r: .24, e: .04, l: 0 }, frag: .30, refund: 15, color: '#c98d5b' },
  { id: 'crystal', name: 'Hộp Pha Lê', icon: '💎', cost: 150, rolls: 2, odds: { c: .25, r: .50, e: .20, l: .05 }, frag: .40, refund: 25, color: '#4cc9f0' },
  { id: 'gold', name: 'Hộp Hoàng Kim', icon: '👑', cost: 350, rolls: 3, odds: { c: 0, r: .35, e: .45, l: .20 }, frag: .45, refund: 40, color: '#f4a100' },
];
const SET_BONUS = 100;
function rollRarity(odds) { let x = Math.random(), acc = 0; for (const k of ['c', 'r', 'e', 'l']) { acc += odds[k]; if (x < acc) return k; } return 'r'; }
// acc.items: mảng id đã sở hữu; acc.frags: {setId:[itemId]}; acc.sets: [setId]
function rollOne(acc, box) {
  const inc = SETS.filter(s => !acc.sets.includes(s.id));
  if (inc.length && Math.random() < box.frag) {
    const s = pick(inc), have = acc.frags[s.id] || [], all = s.items.map(i => i[0]);
    const miss = all.filter(p => !have.includes(p));
    const id = miss.length && Math.random() < .75 ? pick(miss) : pick(all);
    return { type: 'frag', set: s.id, id, dup: have.includes(id) };
  }
  const r = rollRarity(box.odds);
  const pool = DROP_POOL.filter(x => x.r === r), un = pool.filter(x => !acc.items.includes(x.id));
  if (!un.length) {
    const any = DROP_POOL.filter(x => box.odds[x.r] > 0 && !acc.items.includes(x.id));
    if (any.length && Math.random() < .8) { const x = pick(any); return { type: 'item', id: x.id, dup: false }; }
  }
  const x = un.length && Math.random() < .8 ? pick(un) : pick(pool.length ? pool : DROP_POOL);
  return { type: 'item', id: x.id, dup: acc.items.includes(x.id) };
}
// Áp dụng kết quả, trả về danh sách sự kiện để hiển thị
function openBox(acc, box) {
  acc.coins -= box.cost; const out = [];
  for (let i = 0; i < box.rolls; i++) {
    const r = rollOne(acc, box);
    if (r.dup) { acc.coins += box.refund; r.refund = box.refund; }
    else if (r.type === 'item') acc.items.push(r.id);
    else {
      (acc.frags[r.set] = acc.frags[r.set] || []).push(r.id);
      const s = SET_BY_ID[r.set];
      r.have = acc.frags[r.set].length; r.total = s.items.length;
      if (r.have === r.total) { acc.sets.push(s.id); s.items.forEach(([id]) => { if (!acc.items.includes(id)) acc.items.push(id); }); acc.coins += SET_BONUS; r.complete = true; }
    }
    out.push(r);
  }
  return out;
}
