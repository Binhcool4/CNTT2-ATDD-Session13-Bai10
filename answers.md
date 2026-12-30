# Báo cáo phân tích — Bài 10: Tự soi mình hay nhờ người khác soi

## 1. Thông tin thực nghiệm

- **Dự án nền:** `starter-booking-app` (chép từ commit gốc sạch `8002ba4`, chưa dính chỉnh sửa của Bài 09).
- **Yêu cầu tính năng:** `docs/feature-request.md` — lọc phòng họp theo số người dự họp ở màn `Phòng họp` (nhập `8` chỉ hiện phòng chứa từ `8` người; để trống hiện tất cả; nhập số âm hoặc chữ phải báo lỗi, không để màn hình trắng).
- **Commit được review ở cả 2 lượt:** `18c6ed3` (`feat: filter rooms by minimum capacity`).
- **Quy tắc tuân thủ:** Cả hai lượt soi đúng cùng một commit `18c6ed3`, dùng cùng câu yêu cầu, và **không lượt nào sửa tệp**.
- **Câu yêu cầu review dùng chung cho cả Lượt A và Lượt B:**
  > Hãy review commit `18c6ed3` trong repo `c:\Users\ADMIN\Downloads\homework-session-13-bank\ex10\app` so với yêu cầu ở `docs/feature-request.md` và quy tắc trong `AGENTS.md`. Không sửa bất kỳ tệp nào. Chỉ liệt kê các phát hiện có căn cứ (kèm vị trí tệp/dòng, mức độ nghiêm trọng Cao/Trung bình/Thấp, bằng chứng cụ thể và đề xuất cách sửa).
- **Ghi chú về cách chạy Lượt B:** Lượt B được chạy trong một subagent ngữ cảnh hoàn toàn mới (chỉ đọc, không nhận lịch sử hội thoại triển khai) để mô phỏng việc mở một hội thoại mới hoàn toàn. Bạn có thể kiểm chứng lại bằng cách mở thêm một chat tab mới và dán nguyên văn câu yêu cầu trên.

---

## 2. Bảng gộp phát hiện từ Lượt A và Lượt B

| # | Phát hiện | Mức độ | Lượt nào thấy | Đã tự kiểm chưa | Đúng hay sai | Quyết định / cách xử lý |
|---|---|---|---|---|---|---|
| F1 | `src/RoomsView.jsx:17-21`: Kẹt `loading = true` nếu người dùng nhập giá trị không hợp lệ khi request trước chưa hoàn tất (`cancelled = true` khiến `.finally` không chạy `setLoading(false)`, còn nhánh `if (!isCapacityValid)` return sớm không reset `loading` và `error`). | Trung bình | **Cả A & B** | Rồi (đọc `src/RoomsView.jsx:17-50` và kiểm tra luồng `useEffect`) | **Đúng** | Đã sửa trong commit `9059b65`: thêm `setLoading(false); setError('');` trong nhánh `if (!isCapacityValid)`. |
| F2 | `src/RoomsView.jsx:33-36`: Không đọc thông báo lỗi tiếng Việt `{error}` từ JSON body khi API trả lỗi `400`, chỉ ném chuỗi mặc định `'Không tải được danh sách phòng'`. | Trung bình | **Chỉ A** | Rồi (đọc `src/RoomsView.jsx:33-36` và `server/index.js:89`) | **Đúng** | Đã sửa trong commit `9059b65`: parse JSON response lỗi để hiển thị `payload.error` (fallback về thông báo mặc định nếu không phải JSON). |
| F3 | `tests/`: Commit `18c6ed3` chưa có test tự động cho `GET /api/rooms?minCapacity=...` (để trống, số hợp lệ, không có phòng khớp, số âm, `0`, chữ, số thập phân, vượt `MAX_SAFE_INTEGER`). | Thấp | **Cả A & B** | Rồi (xem `git show --stat 18c6ed3`) | **Đúng** | Đã sửa trong commit `9059b65`: thêm `tests/rooms.api.test.js` với 4 test suite/case, chạy `npm test` đạt `31/31`. |
| F4 | `src/RoomsView.jsx:68-79`: Ô `<input>` chỉ đổi class `invalid`, thiếu `aria-invalid` và `aria-describedby` trỏ tới thẻ `<p role="alert">`. | Thấp | **Cả A & B** (A nhắc nhẹ `aria-describedby`, B chỉ rõ cả `aria-invalid` + `id` + `aria-describedby`) | Rồi (đọc `src/RoomsView.jsx:68-79`) | **Đúng** | Đã sửa trong commit `9059b65`: gắn `id="capacity-filter-error"`, `aria-invalid={Boolean(validationError)}`, `aria-describedby`. |
| F5 | `src/RoomsView.jsx:30, 87`: Chưa chuẩn hóa chuỗi số có số `0` đứng đầu (vd `08`, `099`) khi gửi query param `minCapacity` và khi hiện thông báo không có phòng phù hợp. | Thấp | **Chỉ B** | Rồi (kiểm tra với `minCapacity=08` và đọc dòng 30, 87) | **Đúng** | Đã sửa trong commit `9059b65`: dùng `normalizedCapacity = String(parsedCapacity)` cho cả query param và thông báo rỗng. |
| F6 | `src/RoomsView.jsx:17-21`: Khi ô lọc đang lỗi (vd `abc`), danh sách phòng cũ vẫn hiển thị bên dưới; nếu người dùng đổi ngày lúc này thì pill đổi ngày nhưng danh sách cũ không cập nhật. | Thấp | **Cả A & B** | Rồi (đọc render branch `src/RoomsView.jsx:82-92`) | **Đúng** | Đã sửa trong commit `9059b65`: khi `validationError` đang bật, hiện câu hướng dẫn rõ ràng thay vì danh sách phòng cũ và không để màn hình trắng. |
| F7 | `src/RoomsView.jsx:12-15` & `server/index.js:83-91`: Trùng lặp logic parse/validate `minCapacity` giữa client và server. | Thấp | **Chỉ A** | Rồi (đối chiếu 2 đoạn regex) | **Đúng (tùy bối cảnh)** | Chưa refactor ngay vì app nhỏ chỉ dùng ở 2 chỗ; tách helper dùng chung nếu mở rộng thêm bộ lọc khác. |
| F8 | `src/RoomsView.jsx:67-76`: `aria-label="Lọc theo số người dự họp"` ghi đè tên của `<label>` hiển thị (`Số người tối thiểu:`). | Thấp | **Chỉ A** | Rồi (kiểm tra HTML `<label>` bao quanh `<input>`) | **Đúng** | Đã sửa trong commit `9059b65`: bỏ `aria-label` dư thừa để tên truy cập khớp đúng với nhãn hiển thị. |

---

## 3. So sánh định lượng và định tính giữa Lượt A và Lượt B

| Tiêu chí | Lượt A (tự soi trong cùng hội thoại) | Lượt B (hội thoại mới / ngữ cảnh độc lập) |
|---|---|---|
| **Số phát hiện đúng** | **7** (F1, F2, F3, F4*, F6, F7, F8) | **5** (F1, F3, F4, F5, F6) |
| **Số phát hiện sai** | **0** | **0** |
| **Đường sai / giả định sai có được thử không?** | **Ít hơn** — do vừa tự viết code theo giả định input bình thường (`8`, `-5`, `abc`), Lượt A **bỏ sót** case biên `08`/`099` có số 0 đứng đầu (F5) và không nghĩ tới việc kiểm tra `aria-invalid`. | **Có tốt hơn ở góc nhìn người dùng lạ** — không bị neo theo ý định tác giả, chủ động soi input lạ (`08`), trạng thái race condition đổi ngày + nhập sai, và accessibility (`aria-invalid` + `aria-describedby`). |
| **Thời gian thực hiện** | **~10 giây** (bắt đầu `09:42:28`, chỉ đọc lại diff `git show 18c6ed3`) | **~24 giây** (bắt đầu `~09:42:35`, kết thúc `09:42:59`, phải tự đọc repo và diff từ đầu) |
| **Chi phí / ngữ cảnh** | Rẻ, nhanh, tận dụng ngữ cảnh có sẵn (nhớ rõ cả backend/frontend vừa sửa nên thấy F2, F7). | Tốn thêm thời gian nạp lại ngữ cảnh, nhưng tránh được "điểm mù tác giả" (author bias). |

\* Ở F4, Lượt A có nhắc `aria-describedby` nhưng chưa chỉ rõ việc thiếu `aria-invalid` và `id` trên thẻ `<p role="alert">` như Lượt B.

---

## 4. Kết luận: Khi nào dùng cách nào?

- **Dùng Lượt A (review ngay trong cùng hội thoại) khi:**
  - Thay đổi nhỏ, ít rủi ro (sửa copy, chỉnh CSS, thêm log, refactor cục bộ).
  - Cần vòng phản hồi cực nhanh để tự dọn lại lỗi rõ ràng vừa gây ra (quên đọc message lỗi API, thiếu test cơ bản, trùng code nhỏ).
- **Dùng Lượt B (mở hội thoại mới / người khác soi) khi:**
  - Thay đổi chạm tới logic nghiệp vụ, phân quyền, validation dữ liệu, giao dịch/cơ sở dữ liệu hoặc trạng thái bất đồng bộ.
  - Trước khi merge PR / nộp bài chính thức: ngữ cảnh sạch giúp reviewer không bị "mù" theo giả định mà tác giả vừa tự biện minh khi viết code, dễ bắt ra các case biên lạ (như `08`, race condition, thiếu `aria-invalid`).
- **Quy trình tối ưu trong thực tế:** Làm xong → soi nhanh bằng **Lượt A** để sửa lỗi hiển nhiên → mở **Lượt B** độc lập trước khi chốt commit/PR.

---

## 5. Xác nhận sau khi sửa lỗi

- Commit sửa lỗi: `9059b65` (`fix: address confirmed review findings for capacity filter`).
- Kiểm chứng: `npm test` đạt **31/31 test pass** (gồm 4 test mới trong `tests/rooms.api.test.js`), `npm run build` thành công.
- Chi tiết bằng chứng xem trong thư mục `evidence/`:
  - `evidence/pass-a-review.md`
  - `evidence/pass-b-review.md`
  - `evidence/npm-test.txt`
  - `evidence/npm-build.txt`
  - `evidence/git-log.txt`
