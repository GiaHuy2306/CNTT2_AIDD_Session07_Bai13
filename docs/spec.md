# Spec: Tính năng Chuyển lịch cho đồng nghiệp

## 1. Mục tiêu
Cho phép người dùng đang sở hữu lịch đặt phòng họp chuyển quyền sở hữu lịch đó cho một đồng nghiệp khác ngay tại màn hình **Lịch của tôi**, đảm bảo không trùng lịch người nhận và giữ nguyên lịch sử đặt phòng.

## 2. Quy ước kế thừa từ `AGENTS.md`
- Giao diện và thông báo lỗi bằng tiếng Việt; tên biến, hàm, file bằng tiếng Anh.
- Nút chính màu `#b3121b`, bo góc `8px`.
- Ngày hiển thị dạng `Thứ Hai, 14/12`; API và CSDL giữ `YYYY-MM-DD`.
- Danh sách lịch trình bày bằng thẻ, không dùng bảng.
- Không xóa dòng lịch đặt: chuyển lịch thực hiện hủy dòng cũ (`cancelled_at`) và thêm dòng mới.

## 3. Các tình huống nghiệp vụ nhiều cách xử lý (đã chốt)
1. **Cách chọn đồng nghiệp nhận lịch:** Chọn từ danh sách cố định (`Nam`, `Hà`, `Lan`, `Minh`, `Tú`), loại trừ chủ sở hữu hiện tại của lịch.
2. **Xung đột lịch của người nhận:** Chặn chuyển nếu người nhận đã có lịch chưa hủy trùng `date` và giao khoảng `[start_time, end_time)` (`start_time < endTime AND end_time > startTime`), trả về HTTP `409`.
3. **Lưu vết trong CSDL:** Dùng SQLite transaction: cập nhật `cancelled_at` ở dòng cũ và `INSERT` dòng mới với `owner = newOwner`, `transferred_from = oldOwner`.
4. **Xác nhận thao tác:** Form chuyển lịch inline trên thẻ gồm dropdown chọn đồng nghiệp + nút `Xác nhận chuyển` và `Đóng`.

## 4. Yêu cầu chức năng & API

### 4.1. Cơ sở dữ liệu (`server/db.js`)
- Bảng `bookings` có thêm cột `transferred_from TEXT` (mặc định `NULL`, tự động `ALTER TABLE` nếu chưa có).
- `BOOKING_SELECT` trả thêm trường `transferredFrom` (`b.transferred_from AS transferredFrom`).

### 4.2. API Backend (`server/index.js`)
- `GET /api/colleagues`: Trả về danh sách đồng nghiệp `['Nam', 'Hà', 'Lan', 'Minh', 'Tú']`.
- `PATCH /api/bookings/:id/transfer`:
  - Body JSON: `{ toOwner: string }`
  - Kiểm tra `toOwner` hợp lệ (thuộc danh sách đồng nghiệp): nếu thiếu hoặc không hợp lệ -> `400 { error: 'Vui lòng chọn đồng nghiệp hợp lệ' }`.
  - Tìm lịch `id` chưa hủy (`cancelled_at IS NULL`): nếu không có -> `404 { error: 'Không tìm thấy' }`.
  - Nếu `toOwner === existing.owner` -> `400 { error: 'Không thể chuyển lịch cho chính bạn' }`.
  - Kiểm tra trùng lịch người nhận: `SELECT id FROM bookings WHERE owner = ? AND date = ? AND cancelled_at IS NULL AND start_time < ? AND end_time > ?`. Nếu có -> `409 { error: 'Đồng nghiệp này đã có lịch họp trùng giờ' }`.
  - Trong transaction: đặt `cancelled_at` cho dòng cũ, chèn dòng mới với `owner = toOwner`, `transferred_from = existing.owner`. Trả về `200 { ok: true, booking }`.

### 4.3. Giao diện Frontend
- **Header (`src/main.jsx`)**:
  - Thêm bộ chọn người dùng hiện tại (`currentUser`, mặc định `'Nam'`) với danh sách đồng nghiệp từ `/api/colleagues` (hoặc danh sách đồng bộ), truyền `currentUser` xuống `BookingForm` và `MyBookings`.
- **Màn hình Lịch của tôi (`src/MyBookings.jsx`)**:
  - Tải lịch theo `currentUser`: `GET /api/bookings?owner=${currentUser}`.
  - Trên mỗi thẻ lịch: thêm nút `Chuyển lịch` bên cạnh `Đổi giờ` và `Hủy lịch`.
  - Khi bấm `Chuyển lịch`: mở form inline (đóng các form `Đổi giờ` / `Hủy lịch` đang mở trên thẻ khác hoặc cùng thẻ), gồm:
    - Select "Chuyển cho" liệt kê các đồng nghiệp khác `currentUser`.
    - Nút `Xác nhận chuyển` (màu chính `#b3121b`) và nút `Đóng`.
    - Hiển thị lỗi inline nếu API trả lỗi (ví dụ trùng lịch `409`).
  - Khi chuyển thành công: loại bỏ thẻ khỏi danh sách hiện tại của `currentUser` và hiện thông báo ngắn gọn thành công (ví dụ: `Đã chuyển lịch cho Hà`).
  - Nếu thẻ có `transferredFrom`: hiển thị nhãn `Được chuyển từ <transferredFrom>` trên thẻ.

## 5. Tiêu chí nghiệm thu
1. Mở **Lịch của tôi** của `Nam`, thấy nút `Chuyển lịch` trên từng thẻ.
2. Bấm `Chuyển lịch`, danh sách đồng nghiệp không chứa `Nam`.
3. Chuyển một lịch của `Nam` cho `Hà` khi `Hà` không trùng giờ -> thành công, lịch biến mất khỏi danh sách của `Nam`, hiện thông báo `Đã chuyển lịch cho Hà`.
4. Chuyển người dùng ở header sang `Hà` -> thấy lịch vừa chuyển xuất hiện với nhãn `Được chuyển từ Nam`.
5. Thử chuyển một lịch trùng giờ với lịch đang có của `Hà` (ví dụ `13:30–14:30` ngày `2026-12-14`) -> bị chặn và hiện thông báo `Đồng nghiệp này đã có lịch họp trùng giờ`.
6. Kiểm tra DB (`npm run show:bookings`): dòng cũ có `cancelled_at`, dòng mới có `owner = 'Hà'` và `transferred_from = 'Nam'`.

## Lịch sử chỉnh sửa spec
- **Sửa lần 1 (sau rà soát):** Bổ sung yêu cầu tự động đóng form `Đổi giờ` / `Hủy lịch` khi mở `Chuyển lịch` trên cùng thẻ (tránh mở 2 form lồng nhau) và hiển thị thông báo thành công sau khi chuyển để người dùng biết thao tác đã hoàn tất khi thẻ biến mất khỏi danh sách.
