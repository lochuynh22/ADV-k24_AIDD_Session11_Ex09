# S11 Bài 09 · Dọn máy chủ mà không đổi hành vi

[Phân tích và ảnh ba màn hình](answers.md) · [Nhật ký AI](ai-log.md) · [Bằng chứng](evidence/)

Bốn test mới được commit trước khi tách xử lý lịch sang [server/bookings.js](server/bookings.js). Cả 13 test qua trước và sau khi tách.

Dùng Node.js từ 22.13 trở lên. Đã kiểm tra với Node.js 24.15.0.

```sh
npm ci
npm test
npm run build
npm start
```

Mở http://localhost:5191 để thử ứng dụng.
