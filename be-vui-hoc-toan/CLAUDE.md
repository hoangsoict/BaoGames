# Bé Vui Học Toán: bản đồ cho Claude

Game toán lớp 1–5 viết bằng HTML/CSS/JS thuần (không framework). Toàn bộ JS chạy chung **một** `<script>` sau khi build, nên mọi tên ở cấp cao nhất là biến toàn cục dùng chung.

## Nguyên tắc tiết kiệm token
- **Chỉ đọc file liên quan.** Các file đều ngắn (≤ 105 dòng). Dùng bảng dưới để tìm file, đừng đọc cả `src/`.
- **Không bao giờ đọc hay sửa `dist/`.** Đó là bản build, sinh ra bằng `python build.py`.
- Muốn biết id/chủ đề/món đồ đang có: chạy `node tools/inventory.js [topics|items|sets|chars|boxes]` thay vì đọc file dữ liệu.
- Kiểm tra: `python check.py` (thêm `--fast` để bỏ test trình duyệt). Lệnh này chỉ in tóm tắt; khi lỗi mới in chi tiết.
- Sửa bằng Edit theo từng đoạn nhỏ, không viết lại cả file.

## Ở đâu
| Muốn làm | Sửa | Ghi chú |
|---|---|---|
| Thêm chủ đề câu hỏi | `src/content/questions/gradeN.js` | thêm hàm `gN_xxx: d => {...}` vào `Object.assign(GEN,…)` + 1 dòng `[mã, icon, tên]` trong `GRADES[N].topics`. Công cụ (`Q`, `numCh`, `strCh`, `fmtN`, `frac`, hình SVG) nằm trong `_kit.js`; chỉ đọc 15 dòng đầu file đó là đủ. |
| Thêm món đồ (mẫu vẽ có sẵn) | `src/content/items.js` | 1 dòng `[id, tên, nhóm, độ hiếm, mẫu, màu, thêm]`; danh sách mẫu có sẵn xem bằng `inventory.js items` |
| Thêm bộ sưu tập 5 mảnh | `src/content/sets.js` | 5 món `[id, tên, nhóm, mẫu, màu, thêm]` |
| Nhân vật / phông nền | `content/characters.js`, `content/backgrounds.js` | |
| Giá hộp, tỉ lệ, điểm thưởng | `content/boxes.js`, `content/economy.js` | |
| Chỉ số chiến đấu, bảng cấp (tối đa 20) | `content/stats.js` (số liệu), `core/stats.js` (`calcStats`, `levelInfo`) | chỉ số đồ tính theo ô × độ hiếm; test: `tests/test_stats.js` |
| Thú cưng, trứng | `content/pets.js` (dữ liệu), `pet/parts.js` (mẫu vẽ từng loài), `pet/render.js` (`petSVG`), `features/pets/` (chuồng thú, nở trứng, `gainPetExp`) | `acc.pets = {owned:{id:{exp}}, active, candy}` |
| Đánh quái (Phiêu lưu) | `content/monsters.js` (chỉ số quái, cân bằng), `battle/engine.js` (luật trận, hiệu ứng bộ, chiêu thú), `battle/monster.js` (hình quái), `features/battle/` (màn hình, thưởng) | `acc.adv = {topicId: số quái đã thắng}`; test: `tests/test_battle.js` |
| Hành động ngẫu nhiên của nhân vật ở trang chủ | `features/home/acts.js` (danh sách `HOME_ACTS`), keyframes `act-<id>` trong `home.css` | avatar vẽ với `{anim:1}` có nhóm `.av-head` và lớp mặt `.av-closed/.av-happy/.av-mouth` |
| Hành động ngẫu nhiên của thú cưng | `features/pets/acts.js` (`PET_ACTS`), CSS `pact-<id>` trong `pets.css`, tiếng kêu/món ăn: `PET_FLAVOR` trong `content/pets.js` | thú vẽ với `{anim:1}` có `.p-tail`, `.p-head`, `.p-closed/.p-happy` |
| Thưởng bộ 2/3/4/5 món | `content/setbonus.js` | `st` = cộng chỉ số, `fx` = hiệu ứng trong trận; mảnh bộ mặc được ngay khi có |
| Mẫu vẽ mới (kiểu áo, mũ…) | `src/avatar/<phần>.js` | head.js: tóc, mũ, kính, tai, mặt · clothes.js: áo, quần, váy, giày · accessories.js: cổ, tay, lưng · body.js: nền, đuôi · render.js: thứ tự lớp vẽ |
| Quy tắc mặc đồ, sổ đồ `IT` | `src/avatar/catalog.js` | |
| Một màn hình | `src/features/<tên>/` gồm `.js` (logic), `.css`, `.html` (khung) | auth, home, game, wardrobe, shop, leaderboard, admin, collection, pets, battle, install |
| Gắn nút / khởi động | `src/main.js` | |
| Lưu dữ liệu, tài khoản | `src/core/store.js` | **chỉ** lưu vào kho dữ liệu: `claude.use('db')` tại `data/users/<uid>/acc_<key>` hoặc Supabase qua `api/`. Không lưu tiến độ trong `localStorage`; không kết nối được thì `Store.mode = 'off'` và không cho vào chơi |
| Bản Vercel: gọi API | `src/core/cloud.js` (trình duyệt), `api/*.js` (server), `supabase/schema.sql` | chỉ dùng khi không có `window.claude`; `Store.mode === 'server'` |
| Thống kê, xu, `me`, `show()` | `src/core/state.js` | thêm trường mới cho tài khoản → đặt mặc định trong `ensureStats` |
| Quyền chủ game | `isAdminAcc`/`isAdmin` trong `core/state.js`; server: `ADMIN_KEY`, `adminPw` trong `api/_lib.js` | chủ game = đăng nhập tên `admin`; Vercel: mật khẩu là `ADMIN_PIN`; claude.ai: phải là chủ artifact. Xu vô hạn, mở khóa mọi đồ/bộ/thú (trong `ensureStats`), không lên bảng xếp hạng |
| Quản lý tài khoản (khóa, xóa, tặng xu) | `features/admin/`, `api/admin.js`, cột `locked`/`bonus_coins` (`supabase/schema.sql`) | khóa kiểm ở `api/account.js` (423) + `lockedGuard()` ở client; tặng xu qua `claimBonus` (`api/_lib.js`); test: `tests/test_admin_api.js`. Cột mới → chạy lại schema.sql |
| Âm thanh, pháo giấy, toast, modal | `src/core/fx.js` | |
| Màu, font, layout chung | `src/core/base.css` | |

## Thêm một màn hình / tính năng mới
1. Tạo `src/features/<ten>/<ten>.js|.css|.html` (html là `<section class="screen" id="<ten>">`).
2. Thêm `<ten>` vào `FEATURES` trong `build.py` (build cảnh báo nếu quên).
3. Mở màn hình bằng `show('<ten>')`; gắn nút trong `main.js`.
4. Nếu file mới khai báo hằng số mà file khác dùng ở cấp cao nhất → đặt nó trước trong danh sách `JS` của `build.py`.

## Quy tắc không được phá
- **Không đổi tên hay xóa id đã phát hành** (món đồ, bộ, chủ đề, nhân vật): tài khoản của bé đang lưu các id này. Muốn bỏ một món thì ngừng cho ra trong hộp, đừng xóa.
- Dữ liệu tài khoản cũ có thể thiếu trường mới, nên luôn có giá trị mặc định (kiểu `ensureStats`).
- Tên do người chơi nhập phải qua `esc()` trước khi đưa vào HTML.
- Câu hỏi: đáp án phải nằm trong lựa chọn, không trùng, không âm (test sẽ kiểm tra).

## Xuất bản
Có **hai nơi** chạy cùng một mã nguồn; trang tự nhận ra mình đang ở đâu (`Store.mode`): `cloud` = artifact claude.ai, `server` = Vercel + Supabase, `local` = mở file trực tiếp.

**Vercel + Supabase** (giống repo `nhakhoathanhbinh`): Vercel chạy `python3 build.py`, phục vụ `dist/` và các hàm trong `api/`. Khóa `SUPABASE_SECRET_KEY` chỉ ở server; bảng `bvht_accounts` bật RLS không policy. Tên đăng nhập là duy nhất trên toàn game. Hướng dẫn cài đặt: `README.md` mục "Deploy lên Vercel". Đổi dữ liệu tài khoản thì không cần sửa server (toàn bộ nằm trong cột `data`), trừ khi bảng xếp hạng cần thêm trường → sửa `api/leaderboard.js` và `LB.mergeServer`.

**Artifact claude.ai:** Artifact claude.ai `6fe9c196-11c4-40c2-a6ef-6ad00f4ebf3b`: build rồi publish `dist/index.html`.
Quyền đang khai báo: `db` (`leaderboard` mọi người đọc, mỗi người ghi phần `leaderboard/{self}`, chủ game gỡ được) + `user`. Thêm quyền mới thì khai báo trước, publish sau.
