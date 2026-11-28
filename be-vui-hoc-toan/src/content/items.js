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
