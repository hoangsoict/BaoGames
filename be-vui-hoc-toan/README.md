# 🦉 Bé Vui Học Toán

Game học toán cho học sinh **lớp 1–5** (chương trình GDPT 2018), có tài khoản, avatar thay đồ, hộp quà, bộ sưu tập và bảng xếp hạng.
Chạy như một trang web trên claude.ai: https://claude.ai/artifact/EpXpqTMA9JQM9tzBRVXUXt, hoặc trên Vercel với dữ liệu ở Supabase (xem dưới).

## Công nghệ
HTML + CSS + JavaScript thuần, không framework. Nhân vật và quần áo vẽ bằng SVG từ code, âm thanh tạo bằng Web Audio.
Dữ liệu lưu trong kho dữ liệu của trang trên claude.ai (`claude.use("db")`), hoặc trong Supabase qua các API ở `api/` khi chạy trên Vercel. Game **không** lưu tiến độ trên trình duyệt: không kết nối được kho dữ liệu thì chưa vào chơi được (trình duyệt chỉ giữ vé đăng nhập và cài đặt âm thanh).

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
python build.py            # tạo dist/index.html (mở trực tiếp sẽ báo chưa có kho dữ liệu; chơi thử qua test hoặc Vercel)
python check.py            # build + mọi test (--fast: bỏ test trình duyệt)
node tools/inventory.js    # xem nội dung đang có
```
`dist/` không đưa vào git; build lại khi cần.

**Xuất bản:** nhờ Claude build và publish `dist/index.html` lên artifact `6fe9c196-11c4-40c2-a6ef-6ad00f4ebf3b`.

## Thêm nội dung
Xem bảng "Ở đâu" trong `CLAUDE.md`.

## Chạy thử trên máy với dữ liệu thật
Cần Node 20+ và file `.env.local` (SUPABASE_URL, SUPABASE_SECRET_KEY). Lần đầu chạy `npm install`, sau đó:
```
node tools/serve.js
```
rồi mở http://localhost:3000. Script tự build lại và chạy các API trong `api/` giống Vercel. Mọi thay đổi ghi thẳng vào database thật.
Muốn thử với dữ liệu giả thì dùng `local-test.html`.

## Deploy lên Vercel + Supabase
Cấu trúc giống repo `nhakhoathanhbinh`: trang tĩnh + API serverless, khóa Supabase chỉ nằm trên server.
```
api/            Hàm Vercel: ping, register, login, account (lưu), leaderboard, admin (tài khoản admin gỡ tên)
supabase/schema.sql   Tạo bảng bvht_accounts (chạy 1 lần)
vercel.json     Build: python3 build.py → dist/
.env.example    Các biến môi trường cần đặt
```
1. **Supabase:** tạo project → SQL Editor → dán và chạy `supabase/schema.sql`.
   Lấy `Project URL` và **Secret key** (Project Settings → API Keys).
2. **Đẩy code lên GitHub** (`git push`).
3. **Vercel:** Add New → Project → import repo `BaoGames` → **Root Directory: `be-vui-hoc-toan`**, Framework Preset: Other (build/output đã khai báo trong `vercel.json`).
4. **Environment Variables:** `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `ADMIN_PIN` (tuỳ chọn `SESSION_SECRET`) → Deploy.
5. Mở `https://<tên>.vercel.app/api/ping` phải thấy `{"ok":true}`.

**Tài khoản chủ game:** tạo (lần đầu) rồi đăng nhập bằng tên `admin`, mật khẩu là `ADMIN_PIN`. Tài khoản này có xu vô hạn, không lên bảng xếp hạng, và có nút ✖ để gỡ tên một bạn khỏi bảng. Đổi `ADMIN_PIN` trên Vercel là đổi mật khẩu; chưa đặt thì không ai đăng nhập được tên này.
Tài khoản `admin` còn được **mở khóa sẵn mọi món đồ, bộ sưu tập và thú cưng**.
Trong màn hình 🛠️ **Quản lý tài khoản** (bản Vercel) admin có thể, với từng bạn:
- 🔒 **Khóa / mở khóa**: bé vẫn đăng nhập và xem thông tin được nhưng không chơi, không mua, không đổi đồ; máy chủ cũng từ chối lưu tiến độ (HTTP 423).
- 🪙 **Tặng xu**: cộng vào xu và "xu kiếm được" ngay khi bé đăng nhập hoặc lưu lần kế tiếp (không tính vào bảng "Tuần này").
- 🗑️ **Xóa**: xóa hẳn tài khoản (phải gõ lại tên để xác nhận). Tài khoản `admin` không bị khóa, xóa hay tặng xu được.
Bản artifact claude.ai: tài khoản tên `admin` chỉ có quyền chủ game khi người đăng nhập claude.ai là chủ artifact; ba chức năng quản lý trên chỉ có ở bản Vercel.

**Đã deploy từ trước thì phải chạy lại `supabase/schema.sql`** trong SQL Editor (an toàn, chạy nhiều lần được) để thêm hai cột `locked` và `bonus_coins`. Chưa thêm cột thì việc lưu tiến độ vẫn chạy nhưng khóa và tặng xu sẽ báo lỗi.
Tài khoản trên artifact claude.ai không tự chuyển sang bản Vercel (hai nơi lưu khác nhau); các bé tạo tài khoản mới trên bản Vercel.
