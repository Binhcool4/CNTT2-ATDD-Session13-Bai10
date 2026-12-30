# Biên bản review

Phạm vi review: commit `18c6ed3` (`feat: filter rooms by minimum capacity`) trong `ex10/app`
Ngày review: 2026-12-30

| # | Phát hiện | Mức agent xếp | Đã kiểm bằng cách nào | Phân loại | Quyết định và lý do |
|---|---|---|---|---|---|
| F1 | `src/RoomsView.jsx:17-21`: Kẹt `loading = true` nếu nhập giá trị sai trong lúc request trước chưa hoàn tất. | Trung bình (A & B) | Đọc `useEffect` và luồng `cancelled` cleanup | đã xác nhận | Đã sửa trong `9059b65` bằng `setLoading(false); setError('');`. |
| F2 | `src/RoomsView.jsx:33-36`: Không đọc thông báo lỗi `{error}` từ JSON body khi API trả `400`. | Trung bình (A) | Đọc `fetch(...).then(...)` và `server/index.js:89` | đã xác nhận | Đã sửa trong `9059b65` bằng cách parse JSON error payload. |
| F3 | `tests/`: Thiếu test tự động cho `GET /api/rooms?minCapacity=...`. | Thấp (A & B) | Xem `git show --stat 18c6ed3` | đã xác nhận | Đã thêm `tests/rooms.api.test.js` (4 case, pass toàn bộ). |
| F4 | `src/RoomsView.jsx:68-79`: Thiếu `aria-invalid` và `aria-describedby` trên `<input>` khi có lỗi. | Thấp (A & B) | Đọc JSX của `<input>` và `<p role="alert">` | đã xác nhận | Đã sửa trong `9059b65`. |
| F5 | `src/RoomsView.jsx:30, 87`: Chưa chuẩn hóa chuỗi có số `0` đứng đầu (vd `08`). | Thấp (B) | Đọc dòng 30/87 và test API `minCapacity=08` | đã xác nhận | Đã sửa trong `9059b65` bằng `String(parsedCapacity)`. |
| F6 | `src/RoomsView.jsx:17-21`: Danh sách phòng cũ vẫn hiện bên dưới thông báo lỗi khi gõ sai (dễ nhầm nếu đổi ngày). | Thấp (A & B) | Đọc nhánh render `src/RoomsView.jsx` | đã xác nhận | Đã sửa trong `9059b65`: hiện dòng hướng dẫn rõ ràng khi `validationError` bật. |
| F7 | Trùng lặp logic validate `minCapacity` giữa client và server. | Thấp (A) | Đối chiếu `src/RoomsView.jsx` và `server/index.js` | tùy bối cảnh | Giữ nguyên vì app nhỏ chỉ dùng ở 2 chỗ; sẽ tách helper khi mở rộng thêm filter. |
| F8 | `src/RoomsView.jsx:67-76`: `aria-label` ghi đè text `<label>` hiển thị. | Thấp (A) | Kiểm tra Accessible Name của `<input>` trong `<label>` | đã xác nhận | Đã bỏ `aria-label` dư thừa trong `9059b65`. |

Phân loại: đã xác nhận / đúng nhưng đã biết / tùy bối cảnh / chưa kiểm / sai.
