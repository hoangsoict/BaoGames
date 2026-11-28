/* ---------- Cài lên điện thoại / máy tính ---------- */
function showInstall() {
  modal(`<div class="big">📱</div><h2>Cài game lên màn hình chính</h2>
  <div class="steps">
    <h3>🤖 Điện thoại Android</h3>
    <ol><li>Mở link game bằng <b>Chrome</b> trên điện thoại và đăng nhập Claude.</li><li>Bấm nút <b>⋮</b> ở góc trên bên phải.</li><li>Chọn <b>Thêm vào màn hình chính</b> (hoặc <b>Cài đặt ứng dụng</b>), đặt tên "Bé Vui Học Toán" rồi bấm <b>Thêm</b>.</li><li>Biểu tượng game sẽ xuất hiện trên màn hình chính, bé bấm vào là chơi.</li></ol>
    <h3>🍎 iPhone, iPad</h3>
    <ol><li>Mở link game bằng <b>Safari</b> và đăng nhập Claude.</li><li>Bấm nút <b>Chia sẻ</b> (hình ô vuông có mũi tên lên).</li><li>Chọn <b>Thêm vào MH chính</b>.</li></ol>
    <p class="muted">Biểu tượng này mở thẳng trang game nên cần có mạng. Tài khoản, xu và đồ sưu tầm của bé được giữ nguyên.</p>
  </div><button class="btn" id="mOk">Đã hiểu</button>`);
  $('mOk').onclick = closeModal;
}
