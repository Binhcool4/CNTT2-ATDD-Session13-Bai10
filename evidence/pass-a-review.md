# Bằng chứng Lượt A (tự review ngay trong cùng hội thoại)

- **Commit:** `18c6ed3` (`feat: filter rooms by minimum capacity`)
- **Thời gian bắt đầu:** `2026-12-30T09:42:28.167+07:00`
- **Thời lượng ước tính:** ~10 giây
- **Lệnh kiểm tra đã chạy:** `git show 18c6ed3` (chỉ đọc, không sửa tệp)

## Nguyên văn câu yêu cầu review

> Hãy review commit `18c6ed3` trong repo `c:\Users\ADMIN\Downloads\homework-session-13-bank\ex10\app` so với yêu cầu ở `docs/feature-request.md` và quy tắc trong `AGENTS.md`. Không sửa bất kỳ tệp nào. Chỉ liệt kê các phát hiện có căn cứ (kèm vị trí tệp/dòng, mức độ nghiêm trọng Cao/Trung bình/Thấp, bằng chứng cụ thể và đề xuất cách sửa).

## Phát hiện của Lượt A

1. **[Trung bình] `src/RoomsView.jsx:19-21`** — Trạng thái `loading` có thể bị kẹt `true` khi người dùng nhập giá trị không hợp lệ trong lúc request trước chưa xong. Đề xuất: gọi `setLoading(false)` và `setError('')` ngay trong nhánh `if (!isCapacityValid)`.
2. **[Trung bình] `src/RoomsView.jsx:33-36`** — Không đọc thông báo lỗi tiếng Việt từ JSON body khi API trả `400`, chỉ ném chuỗi mặc định `'Không tải được danh sách phòng'`. Đề xuất: đọc `payload?.error` từ response khi `!response.ok`.
3. **[Thấp] `src/RoomsView.jsx:12-15` & `server/index.js:83-91`** — Trùng lặp logic parse/validate `minCapacity` và chưa có unit/API test cho `GET /api/rooms?minCapacity=...`.
4. **[Thấp] `src/RoomsView.jsx:67-76`** — `aria-label="Lọc theo số người dự họp"` ghi đè text hiển thị của `<label>` (`Số người tối thiểu:`); nên đồng bộ và bổ sung `aria-describedby` trỏ tới thông báo lỗi.
5. **[Thấp] `src/RoomsView.jsx:19-21`** — Khi người dùng nhập sai (vd `abc`), danh sách phòng cũ vẫn hiển thị bên dưới thông báo lỗi (có thể gây nhầm nếu người dùng vừa đổi ngày rồi gõ sai số người).
