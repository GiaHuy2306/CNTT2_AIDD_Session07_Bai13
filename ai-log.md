# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | "Làm tính năng chuyển lịch phòng họp cho đồng nghiệp trong app đặt phòng." (1 câu trên bản nháp) | Agent tự đặt 4 quy tắc mặc định: (1) nhập tên đồng nghiệp bằng ô text tự do, (2) không kiểm tra trùng lịch người nhận, (3) `UPDATE owner` trực tiếp trong DB, (4) bấm là chuyển ngay không cần xác nhận. | Đối chiếu với `AGENTS.md` và nghiệp vụ thực tế, thấy thiếu kiểm tra trùng lịch và trái quy ước "không xóa/ghi đè mất dấu". |
| 2 | Hỏi đáp làm rõ 6 câu về danh sách đồng nghiệp, trùng lịch, lưu vết DB, xác nhận chuyển, nhãn hiển thị và cách kiểm chứng UI (`docs/qa.md`). | Chốt đủ 6 câu trả lời làm đầu vào cho spec. | Đọc lại `docs/qa.md`, xác nhận đủ ít nhất 5 câu hỏi đáp và 3+ tình huống nhiều cách xử lý. |
| 3 | Viết `docs/spec.md`, rà soát và sửa ít nhất 1 chỗ; viết `docs/plan.md`, rà soát và sửa ít nhất 1 chỗ; commit trước khi viết code. | Tạo `docs/spec.md` (sửa lần 1: thêm tự động đóng form Đổi giờ/Hủy lịch khi mở Chuyển lịch và hiện thông báo thành công) và `docs/plan.md` (sửa lần 1: tách bộ chọn người dùng thành Task 2 riêng). | Kiểm tra `git log` thấy commit `9254b47` chứa `docs/qa.md`, `docs/spec.md`, `docs/plan.md` trước mọi commit code. |
| 4 | Thực hiện Task 1: Cập nhật `server/db.js` và `server/index.js` (cột `transferred_from`, `GET /api/colleagues`, `PATCH /api/bookings/:id/transfer`). | Hoàn thành API và transaction SQLite hủy dòng cũ + chèn dòng mới. | Chạy server, gọi API bằng `Invoke-RestMethod` (UTF-8) kiểm tra case 200, 400 (tự chuyển), 409 (trùng giờ) và chạy `node server/show-bookings.js`. |
| 5 | Thực hiện Task 2: Thêm bộ chọn `Người dùng` ở header (`src/main.jsx`) và truyền `currentUser` xuống `BookingForm.jsx`. | Cập nhật header và form đặt phòng theo `currentUser`. | Chạy `npm run build` thành công không lỗi. |
| 6 | Thực hiện Task 3: Giao diện Chuyển lịch trên `src/MyBookings.jsx` và `src/styles.css`. | Thêm nút `Chuyển lịch`, form inline xác nhận, báo lỗi trùng giờ, thông báo thành công và nhãn `Được chuyển từ ...`. | Chạy `npm run build` thành công; kiểm thử API/DB tự động đạt yêu cầu (trình duyệt cần bật remote debugging để chụp ảnh tự động). |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Chọn đồng nghiệp nhận lịch | Chọn từ danh sách cố định (`Nam`, `Hà`, `Lan`, `Minh`, `Tú`), ẩn chủ lịch hiện tại | Tránh gõ sai tên hoặc chuyển nhầm cho chính mình. |
| Đồng nghiệp nhận đã có lịch trùng giờ | Chặn chuyển lịch và trả về lỗi `409` ("Đồng nghiệp này đã có lịch họp trùng giờ") | Một người không thể chủ trì hai cuộc họp cùng khung giờ. |
| Cách lưu vết chuyển lịch trong CSDL | Đánh dấu `cancelled_at` ở dòng cũ và `INSERT` dòng mới với `owner` mới + `transferred_from` | Tuân thủ quy ước `AGENTS.md` không xóa/ghi đè mất dấu lịch cũ. |
| Xác nhận thao tác chuyển | Hiện form inline kèm nút `Xác nhận chuyển` (màu `#b3121b`) và `Đóng` | Tránh bấm nhầm làm lịch biến mất khỏi danh sách của người chuyển. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- **Lệch gì:** Ở bản nháp giao 1 câu, agent tự đoán dùng ô nhập chữ tự do và không kiểm tra trùng lịch; ngoài ra khi kiểm thử API bằng PowerShell 5.1 `Invoke-RestMethod` với chuỗi `"Hà"`, PowerShell mặc định gửi mã hóa không phải UTF-8 khiến server nhận sai tên và trả về `400`.
- **Phát hiện bằng cách nào:** Phát hiện qua bước hỏi đáp làm rõ nghiệp vụ và qua output `400 {"error":"Vui lòng chọn đồng nghiệp hợp lệ"}` khi chạy script kiểm thử API Task 1.
- **Đã xử lý và kiểm lại ra sao:** Đã chuẩn hóa spec/plan qua hỏi đáp trước khi code; khi test API đã truyền payload UTF-8 (`[System.Text.Encoding]::UTF8.GetBytes(...)`), xác nhận API trả đúng `409` khi trùng giờ và `200` khi chuyển hợp lệ, đồng thời kiểm tra bảng `bookings` bằng `node server/show-bookings.js`.

## 4. Đối chiếu sản phẩm với mọi tiêu chí trong spec

| Tiêu chí trong spec | Đã bấm / kiểm tra gì | Kết quả | Chỗ lệch và cách xử lý |
|---|---|---|---|
| 1. Nút `Chuyển lịch` hiện trên từng thẻ ở **Lịch của tôi** | Kiểm tra mã nguồn `MyBookings.jsx` (nút `Chuyển lịch` cạnh `Đổi giờ`, `Hủy lịch`) | Đã cài đặt đúng (cần chụp ảnh UI trên trình duyệt vào `evidence/`) | Chưa chụp được ảnh tự động do Chrome chưa bật `remote-debugging`. |
| 2. Dropdown `Chuyển cho` không chứa chủ lịch hiện tại | Kiểm tra `availableColleagues = colleagues.filter(name => name !== currentUser)` và API trả `400` nếu trùng `owner` | Đạt (API test trả `400 Không thể chuyển lịch cho chính bạn`) | Không có lệch. |
| 3. Chuyển lịch hợp lệ sang `Hà` thành công, hiện thông báo `Đã chuyển lịch cho Hà` | Gọi `PATCH /api/bookings/2/transfer` với `{"toOwner":"Hà"}` và kiểm tra logic `MyBookings.jsx` | API trả `200`, loại bỏ thẻ khỏi danh sách `Nam`, đặt `successMessage` | Cần chụp ảnh sau khi bấm trên UI. |
| 4. Chuyển người dùng sang `Hà` thấy lịch kèm nhãn `Được chuyển từ Nam` | Kiểm tra `GET /api/bookings?owner=Hà` và JSX `.booking-transferred-badge` | API trả `transferredFrom: "Nam"`, UI hiển thị `Được chuyển từ Nam` | Cần chụp ảnh sau khi chuyển người dùng ở header. |
| 5. Chuyển lịch trùng giờ của `Hà` bị chặn với lỗi `409` | Tạo lịch `13:30–14:30` ngày `2026-12-14` cho `Nam` rồi gọi `PATCH .../transfer` sang `Hà` | Trả `409 {"error":"Đồng nghiệp này đã có lịch họp trùng giờ"}` | Không có lệch. |
| 6. Kiểm tra DB (`npm run show:bookings`): dòng cũ có `cancelled_at`, dòng mới có `owner = 'Hà'`, `transferred_from = 'Nam'` | Chạy `node server/show-bookings.js` sau khi chuyển lịch | Dòng cũ (`id=2`) có `cancelled_at`, dòng mới (`id=5`) có `owner='Hà'`, `transferred_from='Nam'` | Không có lệch. |
