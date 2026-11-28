# 🦉 Bé Vui Học Toán

Game học toán cho học sinh **lớp 1–5** (chương trình GDPT 2018), có tài khoản, avatar thay đồ, hộp quà, bộ sưu tập và bảng xếp hạng.
Chạy như một trang web trên claude.ai: https://claude.ai/artifact/EpXpqTMA9JQM9tzBRVXUXt

## Công nghệ
HTML + CSS + JavaScript thuần, không framework. Nhân vật và quần áo vẽ bằng SVG từ code, âm thanh tạo bằng Web Audio.
Dữ liệu lưu trong kho dữ liệu của trang trên claude.ai (`claude.use("db")`), có bản dự phòng trong `localStorage`.

## Cấu trúc
```
src/questions.js   Ngân hàng câu hỏi: GEN (hàm sinh đề) và GRADES (chủ đề theo lớp)
src/avatar.js      CHARS, ITEM_DEFS, SETS, BOXES; hàm vẽ avatarSVG(); logic mở hộp quà
src/app.js         Lưu trữ (Store), tài khoản, màn hình, trò chơi, tủ đồ, bảng xếp hạng (LB)
src/shell.html     Khung HTML + CSS; /*__JS__*/ là chỗ chèn code
build.py           Gộp src/ thành index.html
index.html         Bản build để xuất bản (đừng sửa tay)
tests/             Test câu hỏi, test trình duyệt, kho dữ liệu giả
```

## Làm việc
```bash
python build.py                     # build index.html
node tests/test_questions.js        # kiểm tra mọi chủ đề câu hỏi
python tests/e2e_game.py            # test trình duyệt (cần playwright)
python tests/e2e_leaderboard.py     # test bảng xếp hạng với dữ liệu giả
```
Mở `index.html` trực tiếp bằng trình duyệt để chơi thử (khi đó dữ liệu chỉ lưu trong trình duyệt).

**Xuất bản:** nhờ Claude publish `index.html` lên artifact `6fe9c196-11c4-40c2-a6ef-6ad00f4ebf3b`.
Quyền dữ liệu đang khai báo: `db` với `leaderboard` (mọi người đọc, mỗi người ghi phần của mình, chủ game gỡ được) và `user`.

## Thêm nội dung
| Muốn thêm | Sửa ở đâu |
|---|---|
| Chủ đề câu hỏi | thêm hàm vào `GEN` + 1 dòng trong `GRADES[lớp].topics` (`src/questions.js`) |
| Món đồ theo mẫu có sẵn | 1 dòng trong `ITEM_DEFS`: `[id, tên, nhóm, độ hiếm, mẫu, màu, thêm]` |
| Bộ sưu tập 5 mảnh | 1 mục trong `SETS` |
| Hộp quà / giá / tỉ lệ | `BOXES` |
| Kiểu đồ mới | hàm `drawTop/drawHat/...` trong `src/avatar.js` |

Độ hiếm: `s` khởi đầu (có sẵn), `c` thường, `r` hiếm, `e` sử thi, `l` huyền thoại.

## ⚠️ Lưu ý dữ liệu người chơi
- **Không đổi hoặc xoá `id`** của món đồ, nhân vật, bộ sưu tập đã phát hành: bé đang sở hữu sẽ mất đồ.
- Thêm thuộc tính mới cho tài khoản thì gán giá trị mặc định cho tài khoản cũ (xem `ensureStats()` trong `src/app.js`).
- Không lưu thông tin nhạy cảm của trẻ; tên trên bảng xếp hạng nên là biệt danh.
