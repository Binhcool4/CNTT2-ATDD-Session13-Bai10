# Bằng chứng Lượt B (review trong ngữ cảnh mới độc lập)

- **Commit:** `18c6ed3` (`feat: filter rooms by minimum capacity`)
- **Cách chạy:** Subagent `research` (chỉ đọc, không nhận lịch sử hội thoại triển khai)
- **Thời điểm nhận kết quả:** `2026-12-30T02:42:59Z` (`09:42:59+07:00`)
- **Thời lượng ước tính:** ~24 giây

## Nguyên văn câu yêu cầu review

> Hãy review commit `18c6ed3` trong repo `c:\Users\ADMIN\Downloads\homework-session-13-bank\ex10\app` so với yêu cầu ở `docs/feature-request.md` và quy tắc trong `AGENTS.md`. Không sửa bất kỳ tệp nào. Chỉ liệt kê các phát hiện có căn cứ (kèm vị trí tệp/dòng, mức độ nghiêm trọng Cao/Trung bình/Thấp, bằng chứng cụ thể và đề xuất cách sửa).

## Nguyên văn phát hiện của Lượt B

1. **[Trung bình] `src/RoomsView.jsx:17-21, 25, 48-50` — Kẹt trạng thái `loading` hoặc hiển thị dữ liệu cũ khi input không hợp lệ**
   - **Bằng chứng:** Trong `useEffect`, khi `!isCapacityValid`, code gọi `setValidationError(...)` rồi `return` mà không gọi `setLoading(false)`, không xóa `error` và không xử lý `rooms`. Nếu người dùng nhập giá trị hợp lệ (kích hoạt `setLoading(true)`) rồi sửa nhanh sang chữ/số âm trước khi request xong, cleanup đặt `cancelled = true` và UI bị kẹt ở `"Đang tải danh sách phòng..."` kèm lỗi validation. Nếu request trước đã xong, danh sách phòng cũ (hoặc của ngày cũ nếu người dùng đổi ngày khi ô lọc đang lỗi) vẫn hiển thị bên dưới thông báo lỗi.
   - **Đề xuất:** Trong nhánh `if (!isCapacityValid)`, gọi `setLoading(false); setError('');` và cân nhắc `setRooms([])` (hoặc không hiển thị `.card-grid` cũ khi `validationError` đang bật).

2. **[Thấp] `tests/` (không được cập nhật trong commit `18c6ed3`) — Thiếu test cho `GET /api/rooms?minCapacity=...`**
   - **Bằng chứng:** Commit chỉ sửa `server/index.js`, `src/RoomsView.jsx`, `src/styles.css`; chưa có test API nào kiểm tra tham số `minCapacity` (để trống/khoảng trắng, số nguyên dương như `8`, `0`, số âm, chữ, số thập phân, vượt `MAX_SAFE_INTEGER`).
   - **Đề xuất:** Bổ sung test case cho `GET /api/rooms?minCapacity=...` trong `tests/` để kiểm chứng mã trạng thái `200`/`400`, kết quả lọc `capacity >= minCapacity` và thông báo lỗi tiếng Việt.

3. **[Thấp] `src/RoomsView.jsx:68-79` — Thiếu liên kết accessibility cho lỗi validation trên ô nhập**
   - **Bằng chứng:** `<input>` chỉ gắn class `invalid`, chưa có `aria-invalid` hay `aria-describedby` trỏ tới thẻ `<p className="feedback error" role="alert">`.
   - **Đề xuất:** Gắn `id` cho thẻ `<p role="alert">`, đồng thời thêm `aria-invalid={Boolean(validationError)}` và `aria-describedby` trỏ tới `id` đó khi có lỗi.

4. **[Thấp] `src/RoomsView.jsx:30, 87` — Chưa chuẩn hóa chuỗi số có số 0 đứng đầu (ví dụ `08`)**
   - **Bằng chứng:** `params.set('minCapacity', trimmedCapacity)` và chuỗi `` `Không có phòng họp nào chứa được từ ${trimmedCapacity} người.` `` dùng nguyên chuỗi `trimmedCapacity` thay vì giá trị số đã parse.
   - **Đề xuất:** Dùng `String(parsedCapacity)` khi gán query param và hiển thị thông báo rỗng.
