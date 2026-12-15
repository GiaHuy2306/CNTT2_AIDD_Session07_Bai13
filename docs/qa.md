# Hỏi đáp làm rõ nghiệp vụ: Chuyển lịch cho đồng nghiệp

Câu giao ban đầu (1 câu trên bản nháp):
> "Làm tính năng chuyển lịch phòng họp cho đồng nghiệp trong app đặt phòng."

## Các quy tắc agent tự đặt khi chưa hỏi (nếu giao 1 câu)
1. Tự chọn cách nhập tên đồng nghiệp (ô nhập chữ tự do thay vì danh sách chọn).
2. Tự quyết định có kiểm tra trùng lịch của người nhận hay không (mặc định không kiểm tra).
3. Tự quyết định cách lưu CSDL (`UPDATE owner` trực tiếp thay vì tạo dòng mới).
4. Tự quyết định giao diện chuyển lịch (hiện form inline ngay trên thẻ lịch, không cần xác nhận).

## Hỏi đáp làm rõ (6 câu)

1. **Hỏi:** Người dùng chọn đồng nghiệp nhận lịch bằng cách nhập tên tự do hay chọn từ danh sách có sẵn?
   **Đáp:** Chọn từ danh sách đồng nghiệp có sẵn (`Nam`, `Hà`, `Lan`, `Minh`, `Tú`), ẩn hoặc không cho chọn chính chủ lịch hiện tại để tránh gõ sai tên.

2. **Hỏi:** Nếu đồng nghiệp nhận lịch đã có một lịch khác trùng ngày và giao khung giờ đó (kể cả ở phòng khác), hệ thống xử lý thế nào?
   **Đáp:** Chặn không cho chuyển và báo lỗi tiếng Việt rõ ràng ("Đồng nghiệp này đã có lịch họp trùng giờ"), vì một người không thể chủ trì hai cuộc họp cùng lúc.

3. **Hỏi:** Khi chuyển lịch thành công, cơ sở dữ liệu cập nhật trực tiếp cột `owner` hay giữ lịch sử theo quy ước `AGENTS.md`?
   **Đáp:** Theo quy ước `AGENTS.md` (không xóa dòng lịch đặt; đổi lịch thì hủy dòng cũ và thêm dòng mới): đánh dấu `cancelled_at` cho dòng cũ và tạo dòng mới giữ nguyên `room_id`, `title`, `date`, `start_time`, `end_time`, đổi `owner` sang đồng nghiệp mới và lưu `transferred_from` là chủ cũ (trong cùng transaction).

4. **Hỏi:** Trước khi bấm chuyển hẳn, có cần bước xác nhận không?
   **Đáp:** Có. Vì sau khi chuyển, lịch sẽ biến mất khỏi danh sách "Lịch của tôi" của người chuyển, nên cần nút xác nhận ("Xác nhận chuyển") trước khi gọi API.

5. **Hỏi:** Lịch vừa được chuyển có cần hiển thị dấu hiệu nhận biết cho người nhận không?
   **Đáp:** Có, hiển thị nhãn nhỏ trên thẻ lịch của người nhận, ví dụ: `Được chuyển từ Nam`.

6. **Hỏi:** Làm sao kiểm chứng trên giao diện rằng người nhận đã thấy lịch?
   **Đáp:** Thêm bộ chọn người dùng hiện tại ở thanh đầu trang (mặc định `Nam`, có thể chuyển sang `Hà`, `Lan`, `Minh`, `Tú`) để xem "Lịch của tôi" và đặt phòng theo từng người.
