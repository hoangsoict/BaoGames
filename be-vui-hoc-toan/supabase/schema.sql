-- Bé Vui Học Toán: chạy một lần trong Supabase > SQL Editor.
-- Mỗi tài khoản của bé là một dòng; toàn bộ tiến độ (xu, đồ, thống kê) nằm trong cột data (jsonb).
create table if not exists public.bvht_accounts (
  key text primary key,                       -- tên đăng nhập đã chuẩn hoá (bỏ dấu, chữ thường)
  name text not null,                         -- tên hiển thị
  salt text not null,
  hash text not null,                         -- sha256(salt|mật khẩu)
  data jsonb not null default '{}'::jsonb,
  lb_hidden boolean not null default false,   -- chủ game gỡ khỏi bảng xếp hạng
  locked boolean not null default false,      -- chủ game khóa: vẫn đăng nhập, xem được nhưng không chơi, không lưu được
  bonus_coins bigint not null default 0,      -- xu chủ game tặng, chờ cộng vào tài khoản ở lần đăng nhập/lưu kế tiếp
  updated_at bigint not null default 0,       -- updatedAt (ms) của bản đang lưu
  created_at timestamptz not null default now()
);
-- Bảng đã tạo từ trước: thêm hai cột mới (chạy an toàn nhiều lần).
alter table public.bvht_accounts add column if not exists locked boolean not null default false;
alter table public.bvht_accounts add column if not exists bonus_coins bigint not null default 0;
create index if not exists bvht_accounts_lb_idx on public.bvht_accounts (lb_hidden, updated_at desc);

-- Bật RLS và KHÔNG tạo policy nào: chỉ server (khóa secret trên Vercel) đọc/ghi được,
-- khóa publishable/anon ở trình duyệt không chạm được vào bảng.
alter table public.bvht_accounts enable row level security;

-- Project Supabase mới không tự cấp quyền Data API cho bảng tạo bằng SQL:
-- chỉ cấp cho service_role (khóa secret trên Vercel). Không cấp cho anon/authenticated.
grant select, insert, update, delete on table public.bvht_accounts to service_role;
