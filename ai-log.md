# Nhật ký giao việc

## 1. Lời giao đã dùng

Các dòng dưới trích nguyên văn từng bước trong cùng yêu cầu gửi cho Codex.

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Giao agent liệt kê hành vi của các đường API mà bộ test chưa canh. Kiểm lại một chỗ bằng cách làm hỏng và thấy test vẫn xanh. | Bảng khoảng trống trong answers.md | Đảo lọc chủ lịch, 9 test vẫn qua. Khôi phục mã. |
| 2 | Giao viết thêm test cho ít nhất ba hành vi đó, **trước** khi tách. Chúng xanh ngay, nên làm hỏng từng chỗ để thấy đỏ. Commit. | Bốn test trong tests/booking-contracts.test.js | Kiểm tra 13 test xanh trước khi tách. Thử bốn lỗi riêng biệt rồi khôi phục và commit test. |
| 3 | Giao tách tệp, rồi dừng. Chạy `npm test`, xem `git status` và `git diff --stat -- tests` (phải trống). | Tách ba hàm xử lý sang server/bookings.js | Kiểm tra [trạng thái Git](evidence/git-check.txt) và 13 test sau khi tách. |
| 4 | Mở web đi qua ba màn hình, chụp ảnh. Commit. | Ảnh Đặt phòng, Phòng họp, Lịch của tôi | Kiểm tra lịch vừa tạo cùng ngày giờ ở cả ba màn hình rồi commit. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| [Trước khi làm](evidence/baseline.txt) | npm test | 9, 9, 0 | Không | b6a605c |
| [Thử đảo bộ lọc](evidence/blind.txt) | npm test | 9, 9, 0 | Không phát hiện lỗi | Bản thử từ b6a605c |
| [Xanh trước tách](evidence/before-split.txt) | npm test | 13, 13, 0 | Không | 7eae627 |
| Đỏ khi thử từng lỗi | npm test | 13, 12, 1 mỗi lần | Sai chủ lịch, mã HTTP hoặc danh sách ID | Log ở 7eae627, không lưu mã sai |
| [Xanh sau tách](evidence/after-split.txt) | npm test | 13, 13, 0 | Không | 56bc659 |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Đảo điều kiện owner | [Đỏ](evidence/red-owner.txt) sau khi thêm test | Khôi phục phép so sánh bằng |
| Cho phép 13 tuần | [Đỏ](evidence/red-weeks.txt) | Khôi phục tối đa 12 tuần |
| Luôn trả lỗi khi trùng một phần | [Đỏ](evidence/red-skip.txt) | Khôi phục kiểm tra skipConflicts |
| Bỏ buổi được chọn khi hủy chuỗi | [Đỏ](evidence/red-following.txt) | Khôi phục phép so sánh bao gồm ngày được chọn |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Bốn test ban đầu dùng chung dữ liệu tạm. Khi cố tình cho phép 13 tuần, các lịch được tạo ra ảnh hưởng đến test đặt các tuần trống.
- Phát hiện khi một thay đổi làm hai test đỏ.
- Trước khi tách, đổi sang khởi động và dừng máy chủ riêng cho từng test mới. Chạy lại bốn lần thử, mỗi lần chỉ đúng một test đỏ. Sau commit test không sửa thư mục tests.

## 5. Giải thích bằng lời của mình

GET kiểm tra chủ lịch và thứ tự ngày. POST kiểm tra thông báo 400 khi số tuần sai và kết quả 201 khi chỉ đặt tuần trống. PATCH so cả phản hồi và từng dòng sau hủy để phát hiện trường hợp trả đúng ID nhưng ghi sai dữ liệu.

Các test này chưa bao phủ mọi nhánh. Ví dụ, chưa thử hủy bằng POST hay trường hợp toàn bộ tuần đều trùng. Danh sách chi tiết có trong [answers.md](answers.md).
