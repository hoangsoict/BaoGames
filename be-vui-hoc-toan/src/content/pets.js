/* --------- Thú cưng. Không đổi id đã phát hành (tài khoản đang lưu). ---------
   r: độ hiếm (s khởi đầu, c, r, e, l) · style: cute/cool · sp: mẫu vẽ trong pet/parts.js · c, c2: màu chính, màu phụ
   skill: chiêu dùng 💧 trong trận · pas: nội tại (st: cộng chỉ số, pct: cộng %, fx: hiệu ứng trong trận) */
const PETS = [
  { id: 'pet_dog', name: 'Cún Bông', r: 's', style: 'cute', sp: 'dog', c: '#f2c38b', c2: '#fff3e0', skill: { id: 'bark', name: 'Sủa vang', mp: 60, desc: 'Gây 1.5×⚔️ sát thương' } },
  { id: 'pet_cat', name: 'Mèo Mướp', r: 's', style: 'cute', sp: 'cat', c: '#f4a259', c2: '#fff1e0', skill: { id: 'scratch', name: 'Cào liên hoàn', mp: 80, desc: '3 đòn, mỗi đòn 0.6×⚔️' } },
  { id: 'pet_chick', name: 'Gà Con', r: 's', style: 'cute', sp: 'chick', c: '#ffd93d', c2: '#fff6c2', skill: { id: 'peck', name: 'Mổ thóc', mp: 60, desc: 'Hồi 20% máu' } },
  { id: 'pet_frog', name: 'Ếch Xanh', r: 'c', style: 'cute', sp: 'frog', c: '#7ed957', c2: '#d9f7c4', skill: { id: 'tongue', name: 'Lưỡi dính', mp: 60, desc: 'Quái mất lượt kế tiếp' } },
  { id: 'pet_hamster', name: 'Hamster Má Phính', r: 'c', style: 'cute', sp: 'hamster', c: '#e9b872', c2: '#fffaf0', skill: { id: 'stash', name: 'Nhét má', mp: 60, desc: 'Thắng trận được thêm 30 xu' } },
  { id: 'pet_duck', name: 'Vịt Bong Bóng', r: 'c', style: 'cute', sp: 'duck', c: '#fff176', c2: '#ffffff', skill: { id: 'bubble', name: 'Khiên bong bóng', mp: 60, desc: 'Chặn 1 đòn của quái' } },
  { id: 'pet_fox', name: 'Cáo Lửa', r: 'r', style: 'cool', sp: 'fox', c: '#ff7a2f', c2: '#fff4ea', skill: { id: 'firetail', name: 'Đuôi lửa', mp: 100, desc: '2×⚔️ và đốt cháy thêm 3 lượt' }, pas: { st: { crit: 5 }, desc: '💥+5%' } },
  { id: 'pet_bunny', name: 'Thỏ Mây', r: 'r', style: 'cute', sp: 'bunny', c: '#f6f0ff', c2: '#ffc8dd', skill: { id: 'cloudhop', name: 'Nhảy mây', mp: 100, desc: 'Né 2 đòn kế tiếp và hồi 15% máu' }, pas: { st: { dodge: 5 }, desc: '🌀+5%' } },
  { id: 'pet_owl', name: 'Cú Thông Thái', r: 'r', style: 'cool', sp: 'owl', c: '#8d6e63', c2: '#f1e3d3', skill: { id: 'owleye', name: 'Mắt cú', mp: 80, desc: 'Bỏ 2 đáp án sai của câu đang làm' }, pas: { fx: 'owlmp', desc: '💧+5 mỗi câu đúng' } },
  { id: 'pet_wolf', name: 'Sói Tuyết Bạc', r: 'e', style: 'cool', sp: 'wolf', c: '#b8c4d6', c2: '#f4f7fb', skill: { id: 'howl', name: 'Tru trăng', mp: 120, desc: '2.5×⚔️, chắc chắn chí mạng' }, pas: { pct: { atk: 10 }, desc: '⚔️+10%' } },
  { id: 'pet_unicorn', name: 'Kỳ Lân Kẹo Ngọt', r: 'e', style: 'cute', sp: 'unicorn', c: '#fff0f6', c2: '#ffafcc', skill: { id: 'rainbow', name: 'Cầu vồng', mp: 120, desc: 'Hồi 40% máu và chặn 1 đòn' }, pas: { pct: { hp: 10 }, desc: '❤️+10%' } },
  { id: 'pet_turtle', name: 'Rùa Thần Ngọc', r: 'e', style: 'cool', sp: 'turtle', c: '#5cc8a8', c2: '#2a9d8f', skill: { id: 'jadeshell', name: 'Mai ngọc', mp: 100, desc: 'Giảm 70% sát thương trong 3 lượt' }, pas: { st: { def: 5 }, desc: '🛡️+5' } },
  { id: 'pet_dragon', name: 'Rồng Lửa Hoàng Kim', r: 'l', style: 'cool', sp: 'dragon', c: '#ffb703', c2: '#ffe8a3', skill: { id: 'dragonbreath', name: 'Hơi thở rồng', mp: 150, desc: 'Gây 7×⚔️ sát thương' }, pas: { pct: { atk: 15 }, st: { crit: 5 }, desc: '⚔️+15%, 💥+5%' } },
  { id: 'pet_phoenix', name: 'Phượng Hoàng', r: 'l', style: 'cool', sp: 'phoenix', c: '#ff5d3a', c2: '#ffd166', skill: { id: 'rebirthfire', name: 'Lửa tái sinh', mp: 150, desc: '3×⚔️, hồi máu bằng sát thương gây ra' }, pas: { fx: 'revive', desc: 'Hồi sinh 1 lần mỗi trận' } },
  { id: 'pet_angelbun', name: 'Bánh Bao Thiên Thần', r: 'l', style: 'cute', sp: 'bun', c: '#fffdf7', c2: '#ffd6e0', skill: { id: 'miracle', name: 'Phép màu', mp: 150, desc: 'Hồi đầy máu và nhân đôi xu trận này' }, pas: { st: { luck: 15 }, desc: '🍀+15%' } },
];
const PET_BY_ID = Object.fromEntries(PETS.map(p => [p.id, p]));
const PET_STARTERS = PETS.filter(p => p.r === 's').map(p => p.id);
// Chỉ số thú theo độ hiếm: [cấp 1, cấp 20], tăng đều theo cấp
const PET_GROWTH = { s: { hp: [10, 50], atk: [1, 6] }, c: { hp: [15, 70], atk: [2, 9] }, r: { hp: [20, 95], atk: [3, 13] }, e: { hp: [30, 130], atk: [4, 18] }, l: { hp: [40, 170], atk: [6, 25] } };
// Hình dạng theo cấp: Bé, Lớn (5), Trưởng thành (12), Tối thượng (20)
const PET_FORMS = [[1, 'Bé'], [5, 'Lớn'], [12, 'Trưởng thành'], [20, 'Tối thượng']];
const PET_CANDY_EXP = 100;
const EGGS = [
  { id: 'egg_c', name: 'Trứng Thường', icon: '🥚', cost: 120, odds: { c: .70, r: .25, e: .05, l: 0 }, color: '#e9c46a' },
  { id: 'egg_m', name: 'Trứng Phép', icon: '🔮', cost: 300, odds: { c: .20, r: .50, e: .25, l: .05 }, color: '#9b5de5' },
  { id: 'egg_d', name: 'Trứng Rồng', icon: '🐉', cost: 600, odds: { c: 0, r: .30, e: .50, l: .20 }, color: '#e63946' },
];
// Tiếng kêu và món ăn yêu thích theo mẫu vẽ (dùng cho hành động ở trang chủ)
const PET_FLAVOR = {
  dog: ['Gâu gâu!', '🦴'], cat: ['Meo~', '🐟'], chick: ['Chíp chíp!', '🌾'], frog: ['Ộp ộp!', '🪰'], hamster: ['Chít chít!', '🌻'],
  duck: ['Cạp cạp!', '🍞'], fox: ['Grừ~', '🍗'], bunny: ['Pip pip!', '🥕'], owl: ['Hú hú!', '🐛'], wolf: ['Aooo~', '🍖'],
  unicorn: ['Hí hí~', '🍭'], turtle: ['Ụm bò~', '🥬'], dragon: ['Gàooo!', '🍖'], phoenix: ['Chiu chiu!', '🌶️'], bun: ['Bánh bao nè~', '🍵'],
};
