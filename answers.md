# S11 Bài 09 · Dọn máy chủ mà không đổi hành vi

## Khoảng trống của 9 test gốc

| Đường API | Hành vi chưa được kiểm tra trực tiếp | Bổ sung |
|---|---|---|
| GET /api/bookings?owner=Linh | Chỉ trả lịch của Linh, ngày tăng dần, có tên phòng | Có |
| POST /api/bookings | Từ chối số tuần ngoài 2–12 hoặc không nguyên, báo đúng lỗi và không ghi dữ liệu | Có |
| POST /api/bookings | Khi skipConflicts bật, chỉ lưu các tuần trống, cùng seriesId, trả đúng ngày và số lượng | Có |
| PATCH /api/bookings/:id/cancel | Hủy từ giữa chuỗi phải gồm cả buổi được chọn, giữ buổi trước và trả đúng cancelledIds | Có |
| POST /api/bookings | Khi tất cả các tuần đều trùng, trả 409 kèm thông báo riêng | Chưa |
| POST /api/bookings/:id/cancel | Hỗ trợ POST ngoài PATCH, mặc định hủy đơn khi thiếu scope | Chưa |
| GET /api/rooms | Không truyền ngày thì không có bookedSlots. Khi có ngày, chỉ liệt kê giờ đã đặt theo thứ tự bắt đầu | Kiểm tra một khung giờ trên web |
| GET /api/health và đường API lạ | Trả 200 với ok bằng true hoặc 404 với thông báo tương ứng | Chưa kiểm tra đủ nội dung |

Bộ test cũ đọc toàn bộ lịch qua GET không kèm owner. Khi đảo điều kiện SQL để lấy sai chủ lịch, [cả 9 test vẫn qua](evidence/blind.txt). Đây là lý do cần bổ sung test trước khi di chuyển mã.

## Thử làm hỏng từng hành vi

[13 test đều qua trên mã gốc](evidence/before-split.txt). Mỗi lần chỉ thay một điều kiện trong server/index.js, chạy npm test rồi khôi phục tệp trước lần tiếp theo.

| Thay đổi tạm | Sai lệch quan sát được | Kết quả |
|---|---|---|
| Đổi `owner = ?` thành `owner <> ?` | Trả lịch của Nam và Hà thay vì Linh | [12 qua, 1 lỗi](evidence/red-owner.txt) |
| Đổi `weeks > 12` thành `weeks > 13` | Chấp nhận 13 tuần, trả 201 thay vì 400 | [12 qua, 1 lỗi](evidence/red-weeks.txt) |
| Bỏ qua lựa chọn skipConflicts khi có tuần trùng | Trả 409 thay vì 201 cho hai tuần trống | [12 qua, 1 lỗi](evidence/red-skip.txt) |
| Đổi `date >= ?` thành `date > ?` | Thiếu ID của buổi giữa trong cancelledIds | [12 qua, 1 lỗi](evidence/red-following.txt) |

## Sau khi tách

[server/index.js](server/index.js) nhận yêu cầu, chọn đường API và giữ hàm gửi JSON. [server/bookings.js](server/bookings.js) xử lý danh sách, tạo và hủy lịch. Ba hàm dùng chung kết nối SQLite và hàm gửi phản hồi cũ. Phần kiểm tra thời gian đi cùng xử lý hủy. Không đổi lược đồ dữ liệu hay giao diện.

[13/13 test qua](evidence/after-split.txt). [Kết quả Git](evidence/git-check.txt) chỉ ghi nhận index.js sửa và bookings.js mới trong server. Có thể kiểm tra lại bằng `git diff --stat 7eae627 56bc659 -- tests` với kết quả trống.

## Kiểm tra ba màn hình trên Chrome

1. Nhập “Họp kế hoạch quý I” ở Phòng Sen ngày 05/01/2027, 09:00–10:00. Bấm đặt và nhận HTTP 201.

![Đặt phòng](evidence/01-booking.png)

2. Lọc đúng ngày trên màn hình Phòng họp. Phòng Sen hiển thị khung giờ đã đặt.

![Phòng họp](evidence/02-rooms.png)

3. Mở Lịch của tôi. Thẻ mới hiển thị đúng tiêu đề, phòng, thời gian và trạng thái Đã đặt.

![Lịch của tôi](evidence/03-my-bookings.png)
