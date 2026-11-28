# 🦉 Bé Vui Học Toán

Game học toán cho học sinh **lớp 1–5** (chương trình GDPT 2018), có tài khoản, avatar thay đồ, hộp quà, bộ sưu tập và bảng xếp hạng.
Chạy như một trang web trên claude.ai: https://claude.ai/artifact/EpXpqTMA9JQM9tzBRVXUXt

## Công nghệ
HTML + CSS + JavaScript thuần, không framework. Nhân vật và quần áo vẽ bằng SVG từ code, âm thanh tạo bằng Web Audio.
Dữ liệu lưu trong kho dữ liệu của trang trên claude.ai (`claude.use("db")`), có bản dự phòng trong `localStorage`.

## Cấu trúc
```
src/
  core/         Tiện ích, lưu trữ (store), trạng thái & xu, hiệu ứng, CSS chung
  content/      DỮ LIỆU: câu hỏi theo lớp, nhân vật, vật phẩm, bộ sưu tập, hộp quà, điểm thưởng
  avatar/       Vẽ nhân vật SVG theo từng phần + sổ vật phẩm
  features/     Mỗi màn hình một thư mục (js + css + html): auth, home, game, wardrobe, shop, leaderboard, collection, install
  main.js       Gắn nút, khởi động
  shell.html    Khung trang
build.py        Gộp src/ thành dist/index.html (thứ tự file khai báo ở đầu file)
check.py        Build + chạy mọi test, in tóm tắt
tools/inventory.js  Liệt kê nhanh chủ đề, đồ, bộ, hộp đang có
tests/          Test câu hỏi, test trình duyệt, kho dữ liệu giả
CLAUDE.md       Bản đồ dự án cho Claude
```

## Làm việc
```bash
python build.py            # tạo dist/index.html (mở trực tiếp bằng trình duyệt để chơi thử)
python check.py            # build + mọi test (--fast: bỏ test trình duyệt)
node tools/inventory.js    # xem nội dung đang có
```
`dist/` không đưa vào git; build lại khi cần.

**Xuất bản:** nhờ Claude build và publish `dist/index.html` lên artifact `6fe9c196-11c4-40c2-a6ef-6ad00f4ebf3b`.

## Thêm nội dung
Xem bảng "Ở đâu" trong `CLAUDE.md`.
