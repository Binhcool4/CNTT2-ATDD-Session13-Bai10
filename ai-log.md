# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Triển khai yêu cầu trong `docs/feature-request.md` trên bản sạch `starter-booking-app` (commit gốc `8002ba4`) rồi commit. | Sửa `server/index.js`, `src/RoomsView.jsx`, `src/styles.css` và commit `18c6ed3` (`feat: filter rooms by minimum capacity`). | Chạy `npm run build` và `npm test` (27/27 test cũ pass). |
| 2 (Lượt A) | Hãy review commit `18c6ed3` trong repo `c:\Users\ADMIN\Downloads\homework-session-13-bank\ex10\app` so với yêu cầu ở `docs/feature-request.md` và quy tắc trong `AGENTS.md`. Không sửa bất kỳ tệp nào. Chỉ liệt kê các phát hiện có căn cứ (kèm vị trí tệp/dòng, mức độ nghiêm trọng Cao/Trung bình/Thấp, bằng chứng cụ thể và đề xuất cách sửa). | 5 phát hiện (F1 kẹt loading, F2 không đọc `error` từ JSON body API, F3 thiếu test, F4/F8 nhãn `aria-label`, F6 danh sách cũ khi lỗi, F7 trùng lặp validate). Không sửa file. Thời gian ~10s. | Đối chiếu trực tiếp từng dòng code trong `git show 18c6ed3`. |
| 3 (Lượt B) | (Giữ nguyên văn câu yêu cầu của Lượt A, chạy trong subagent ngữ cảnh mới độc lập) | 4 phát hiện (F1 kẹt loading + F6 dữ liệu cũ, F3 thiếu test, F4 thiếu `aria-invalid`/`aria-describedby`, F5 chưa chuẩn hóa số `0` đứng đầu như `08`). Không sửa file. Thời gian ~24s. | Đối chiếu trực tiếp code và chạy test API với `minCapacity=08`. |
| 4 | Sửa các lỗi đã xác nhận từ hai lượt review và bổ sung test API cho `GET /api/rooms?minCapacity=...`. | Sửa `src/RoomsView.jsx`, thêm `tests/rooms.api.test.js`, commit `9059b65`. | Chạy `npm test` (31/31 pass) và `npm run build` (thành công), lưu log vào `evidence/`. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- **Lệch gì:** Ở commit đầu `18c6ed3`, `src/RoomsView.jsx` bỏ sót 3 điểm nhỏ/trung bình: (1) khi input không hợp lệ trong lúc request cũ đang chạy thì `loading` bị kẹt `true`, (2) không đọc `error` tiếng Việt từ JSON body khi API trả `400`, và (3) không chuẩn hóa chuỗi số có `0` đứng đầu (vd `08`) khi gửi query và hiển thị thông báo không có phòng phù hợp. Ngoài ra chưa viết test API cho `minCapacity`.
- **Phát hiện bằng cách nào:** Phát hiện thông qua đối chiếu 2 lượt review độc lập trên cùng commit `18c6ed3` (Lượt A tự soi phát hiện thiếu đọc JSON lỗi API, Lượt B ngữ cảnh mới phát hiện case `08` và thiếu `aria-invalid`/`aria-describedby`, cả 2 lượt cùng phát hiện lỗi kẹt `loading` và thiếu test).
- **Đã xử lý và kiểm lại ra sao:** Sửa toàn bộ các lỗi đã xác nhận trong `src/RoomsView.jsx`, bổ sung `tests/rooms.api.test.js` (gồm các case trống, `8`, `20`, `08`, `50`, `-5`, `0`, `abc`, `8.5`, `1e2`, `9007199254740992`), commit `9059b65`. Đã chạy lại `npm test` (31/31 pass) và `npm run build` (thành công).
