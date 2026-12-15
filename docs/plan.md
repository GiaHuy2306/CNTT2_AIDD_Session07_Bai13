# Plan: Triển khai tính năng Chuyển lịch cho đồng nghiệp

## Danh sách Task (làm lần lượt và tự kiểm từng task)

### Task 1: Cập nhật CSDL và API Backend
- **File:** `server/db.js`, `server/index.js`
- **Việc cần làm:**
  1. Thêm cột `transferred_from TEXT` vào bảng `bookings` (cả `CREATE TABLE` và `ALTER TABLE` kiểm tra cột).
  2. Cập nhật `BOOKING_SELECT` trả thêm `transferredFrom`.
  3. Thêm `GET /api/colleagues` trả danh sách đồng nghiệp cố định.
  4. Thêm `PATCH /api/bookings/:id/transfer` kiểm tra đầu vào, kiểm tra trùng lịch người nhận, thực hiện transaction hủy dòng cũ + tạo dòng mới.
- **Cách tự kiểm Task 1:** Khởi động server, gọi API bằng `Invoke-RestMethod` test các trường hợp: lấy danh sách đồng nghiệp, chuyển hợp lệ, chuyển trùng giờ (409), chuyển cho chính mình (400), chạy `node server/show-bookings.js` xem dữ liệu.

### Task 2: Thêm bộ chọn người dùng ở Header & truyền `currentUser`
- **File:** `src/main.jsx`, `src/BookingForm.jsx`, `src/styles.css`
- **Việc cần làm:**
  1. Thêm state `currentUser` (mặc định `'Nam'`) và `<select>` chuyển người dùng ở header.
  2. Truyền `currentUser` vào `BookingForm` (dùng làm `owner` khi đặt phòng) và `MyBookings`.
- **Cách tự kiểm Task 2:** Chạy `npm run build` không lỗi, kiểm tra giao diện chuyển người dùng.

### Task 3: Giao diện Chuyển lịch trên `MyBookings.jsx`
- **File:** `src/MyBookings.jsx`, `src/styles.css`
- **Việc cần làm:**
  1. Tải lịch theo `currentUser` (`useEffect` phụ thuộc `currentUser`).
  2. Thêm nút `Chuyển lịch` và form inline chọn đồng nghiệp, nút `Xác nhận chuyển` + `Đóng`.
  3. Xử lý lỗi inline, xóa thẻ khỏi danh sách khi thành công, hiện thông báo `Đã chuyển lịch cho ...`.
  4. Hiển thị nhãn `Được chuyển từ ...` nếu `booking.transferredFrom` có giá trị.
- **Cách tự kiểm Task 3:** Chạy `npm run build`, mở trình duyệt kiểm tra toàn bộ luồng từ `Nam` sang `Hà`, kiểm tra case trùng giờ và chụp ảnh minh chứng vào `evidence/`.

## Lịch sử chỉnh sửa plan
- **Sửa lần 1 (sau rà soát):** Tách việc truyền `currentUser` ở `main.jsx` và `BookingForm.jsx` thành Task 2 riêng trước khi làm `MyBookings.jsx` (Task 3), giúp kiểm tra độc lập việc chuyển người dùng và đặt phòng theo người dùng mới.
