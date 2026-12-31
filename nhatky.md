# 📓 Nhật Ký Thực Hiện Bài Tập: Vibe Coding Ứng Dụng Android

- **Tên sản phẩm:** Đạo Chích Đại Hiệp (Stealth Thief Game)
- **Họ và tên:** Nguyễn Việt Long
- **Mã sinh viên:** K235480106047
- **Lớp:** K59KTP
---

## Bước 1. Xây dựng ý tưởng và tinh chỉnh Prompt

### 1.1. Ý tưởng ban đầu
Ban đầu tôi muốn làm một game giải trí đơn giản trên điện thoại Android. Sau khi trao đổi với AI, tôi quyết định đổi sang một đề tài sáng tạo và hài hước hơn: **Game làm kẻ trộm ("Đạo Chích Đại Hiệp")** gồm 3 độ khó:
- **"18" (Móc túi):** Lấy đồ có giá trị của người đi đường, mục tiêu 6/9/12, có yếu tố bất lợi.
- **"36" (Trộm dép):** Bản đồ lưới 6x6 gồm 36 ngôi nhà mang tên đời thường Việt Nam, tone đêm xanh thẫm và đèn đường vàng ấm áp, âm thanh tổng hợp bằng Web Audio API, mục tiêu 9/12/18 và có danh hiệu ẩn khi hoàn thành cả 3 mốc.
- **"Asian" (Tổng hợp):** Bản đồ 5x5 gồm 1x5 con đường ở giữa để móc túi và 4x5 căn nhà hai bên đường để trộm dép, mục tiêu 3/6, 6/12, 9/18.

Cơ chế chung cho cả 3 chế độ là thanh cảnh giác tăng dần và giới hạn 3 lần bị phát hiện là thua, kèm hệ thống danh hiệu khi thắng/thua.

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/c35a6c6a-7278-4b11-a8b3-79ff55255af1" />

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/59950017-dc07-4e97-99b1-d84bf1415d7d" />

### 1.2. Quá trình trao đổi với AI & Prompt cuối cùng
Tôi sử dụng công cụ AI để tinh chỉnh lại các yêu cầu về mặt kỹ thuật: chọn giải pháp bọc game HTML5/CSS/JS trong **Android WebView (Kotlin)** để vừa dùng được Web Audio API, vừa tương thích tốt trên cả điện thoại lẫn máy tính và dễ biên dịch bằng Android Studio.

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/49405188-350e-4adf-aa5d-4d508d220d2b" />

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/5654817b-20bc-431c-a258-94aa152bafd2" />

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/805f2e4f-aa19-4f24-a38e-e052c29608bd" />

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/2fd60472-6edc-4574-9bc3-3d2bcebc3250" />

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/cec520de-1434-4745-8822-7b0bcf0d939b" />

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/cebbb37a-5a90-4b01-b2c8-54f19462a069" />

---

## Bước 2. Sinh mã nguồn bằng Google AI Studio & Push lên GitHub

### 2.1. Sinh mã nguồn trên Google AI Studio
- Dán Prompt đã tinh chỉnh

```
Hãy đóng vai một lập trình viên Game & Android chuyên nghiệp. Hãy xây dựng cho tôi một trò chơi có tên là **"Đạo Chích Đại Hiệp" (Stealth Thief Game)** dưới dạng một ứng dụng Android hoàn chỉnh (sử dụng Kotlin + Android WebView nạp game HTML5/CSS/JS từ thư mục `assets/index.html` để có thể build APK ngay bằng Android Studio mà không cần thư viện ngoài, đồng thời giao diện tương thích mượt mà trên cả màn hình điện thoại lẫn máy tính).

### 1. PHONG CÁCH THIẾT KẾ & GIAO DIỆN CHUNG
- **Tone màu chủ đạo (lấy cảm hứng từ chế độ "36"):** Đêm xanh thẫm (`#0B132B`, `#1C2541`) pha ánh đèn đường vàng ấm áp (`#F4D35E`, `#EE964B`), hiệu ứng bóng đổ/hào quang đèn đường dịu mắt.
- **Trang chủ (Home Screen):** Bắt mắt, mang phong cách đêm phố Việt Nam huyền bí nhưng hài hước. Hiển thị tiêu đề game, 3 thẻ chọn độ khó: **"18"**, **"36"**, **"ASIAN"**, kèm phần chọn Mục tiêu trước khi bấm "Bắt đầu hành nghề".
- **Âm thanh tổng hợp bằng Web Audio API (không dùng file mp3 bên ngoài):**
  - Tiếng bước chân nhẹ nhàng khi di chuyển.
  - Tiếng chó sủa gắt khi đi gần nhà có chó/nguy hiểm.
  - Tiếng "tách/sột soạt" khi móc túi hoặc nhặt dép thành công.
  - Tiếng còi báo động / huýt sáo cảnh sát khi bị phát hiện.
  - Nhạc nền/âm thanh hiệu ứng khi thắng hoặc thua (có nút bật/tắt âm thanh).
- **Cơ chế cảnh giác chung (áp dụng cho cả 3 chế độ):**
  - Thanh cảnh giác (Alert Bar) từ 0% đến 100%.
  - Mỗi lần thực hiện thành công (móc túi/trộm dép), thanh cảnh giác tăng nhẹ.
  - Nếu bị phát hiện: mất 1 lượt (tổng cộng tối đa **3 lần bị phát hiện là thua**), đồng thời sau mỗi lần bị phát hiện thanh cảnh giác nền/mức độ nhạy sẽ tăng cao hơn khiến các lượt sau khó hơn.

### 2. CHI TIẾT 3 ĐỘ KHÓ & LUẬT CHƠI

#### A. Độ khó "18" — Chế độ Móc Túi
- **Lối chơi:** Nhân vật đi trên con đường đông người. Sử dụng thao tác chạm/kéo mô phỏng **2 ngón tay** (trên điện thoại chạm giữ 2 điểm hoặc thao tác nhanh vào vùng túi đang nhấp nháy của người đi đường; trên máy tính hỗ trợ click/giữ chuột hoặc phím). Móc các món đồ có giá trị (ví tiền, điện thoại, nhẫn vàng, đồng hồ...) trong túi người đi đường mà không để họ quay lại phát hiện.
- **Yếu tố gây bất lợi:** Người đi đường thỉnh thoảng bất ngờ quay đầu lại, vấp ổ gà/rào chắn, ánh đèn pin/camera an ninh quét qua, hoặc xe máy chạy ngang làm giật mình.
- **Mục tiêu hoàn thành:** Người chơi được chọn 1 trong 3 mốc: **6 / 9 / 12** món đồ.
- **Danh hiệu:** AI tự sáng tạo các danh hiệu hài hước, đúng chất cho từng mốc hoàn thành (6, 9, 12) và các danh hiệu khi bị thua (bị bắt do phát hiện 3 lần).

#### B. Độ khó "36" — Chế độ Trộm Dép
- **Bản đồ:** Lưới **6x6** gồm 36 ô là 36 ngôi nhà mang tên thơ mộng đậm chất đời thường Việt Nam (ví dụ: *Hẻm Hoa Giấy, Nhà Cô Ba Tạp Hóa, Quán Trà Đá Đầu Ngõ, Tiệm Cắt Tóc Gió Lùa, Nhà Bác Tổ Trưởng, Sân Phơi Đêm Trăng...*).
- **Lối chơi:** Di chuyển lén lút giữa các ô nhà để trộm những đôi dép tổ ong, dép lào, sneaker để trước hiên. Cẩn thận các mối nguy bất ngờ: chó giữ nhà sủa, đèn cảm biến bật sáng, người nhà mở cửa.
- **Mục tiêu hoàn thành:** Chọn 1 trong 3 mốc: **9 / 12 / 18** đôi dép.
- **Danh hiệu:**
  - AI tự sáng tạo danh hiệu hài hước riêng cho từng mốc hoàn thành (9, 12, 18) và danh hiệu khi thua.
  - **Danh hiệu ẩn (Easter Egg):** Khi người chơi hoàn thành đủ cả 3 mốc mục tiêu (9, 12 và 18 — lưu tiến độ bằng `localStorage`), mở khóa và hiển thị danh hiệu ẩn: **"Thanh Hóa mảnh đất anh hùng, 12 đôi dép mất cùng một đêm"**.

#### C. Độ khó "ASIAN" — Chế độ Tổng Hợp
- **Bản đồ:** Lưới **5x5** với bố cục đặc biệt:
  - **Con đường ở giữa (1x5):** Dành cho việc đi lại và thực hiện cơ chế **móc túi** người đi đường (như chế độ "18").
  - **Hai bên đường (2x5 mỗi bên = 4x5 căn nhà):** Các ngôi nhà mang tên đời thường Việt Nam để lẻn vào **trộm dép** (như chế độ "36").
- **Lối chơi:** Kết hợp nhịp nhàng cả hai kỹ năng trong cùng một màn chơi với thanh cảnh giác chung và 3 mạng bị phát hiện.
- **Mục tiêu hoàn thành:** Chọn 1 trong 3 mốc (số vật móc được / số dép trộm được): **3/6**, **6/12**, **9/18**.
- **Danh hiệu:** AI tự sáng tạo danh hiệu độc đáo cho từng mốc hoàn thành và khi thua.

### 3. YÊU CẦU KỸ THUẬT & SẢN PHẨM ĐẦU RA
1. Sinh mã nguồn đầy đủ dự án Android Studio (Kotlin + `MainActivity.kt` chứa `WebView` toàn màn hình, bật JavaScript, DOM Storage cho `localStorage`) kèm toàn bộ code game trong `app/src/main/assets/index.html` (CSS, JS, Web Audio API gộp gọn hoặc tách file rõ ràng, **không lỗi cú pháp**, không phụ thuộc link ảnh/âm thanh bên ngoài).
2. Giao diện HUD trong game rõ ràng: Hiển thị Tiến độ mục tiêu, Thanh cảnh giác (%), Số lần bị phát hiện còn lại (❤️❤️❤️ hoặc biểu tượng cảnh sát), nút Tạm dừng/Về trang chủ, nút Âm thanh.
3. Có màn hình Tổng kết (Thắng/Thua) hiển thị thống kê chi tiết, **Danh hiệu đạt được**, thông báo mở khóa **Danh hiệu ẩn** (nếu đủ điều kiện) và nút Chơi lại.
4. Tạo kèm một file `README.md` chuyên nghiệp giới thiệu dự án (Tên game, Ý tưởng, 3 chế độ chơi, Danh hiệu, Công nghệ sử dụng, Hướng dẫn chạy) và chừa sẵn chỗ trống cho thông tin tác giả (Họ tên, MSSV, Lớp).
```
<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/fa719e05-4b5a-46e4-8755-84476788b3f9" />

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/b6e304af-ffc7-40fc-b013-1b9417db360c" />

### 2.2. Đẩy mã nguồn lên GitHub

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/92fee484-64e0-448a-a705-3655eeba8671" />

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/10dda86b-cdf0-4d54-bac8-7c82a26b4470" />

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/aa1ea051-9f8f-49a3-9217-2808d30f13d3" />

---

## Bước 3. Biên dịch ứng dụng bằng Android Studio

1. Pull (clone) mã nguồn từ GitHub về máy tính.
2. Mở dự án bằng **Android Studio**, chờ đồng bộ Gradle.
3. Tiến hành biên dịch ứng dụng ra file APK (hoặc sửa các lỗi phát sinh nếu có).

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/558e3fbf-9520-4ca3-b761-98875538c65f" />

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/9654be77-21dc-4596-a7ba-759996fe740f" />

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/f3f800ca-48a7-48e0-a133-2c6b03ad9c71" />

---

## Bước 4. Chạy thử ứng dụng trên thiết bị thật / máy ảo

Cài đặt và chạy thử ứng dụng trên điện thoại Android thật (bật *USB debugging*) hoặc trên trình giả lập (Android Emulator). Kiểm tra các tính năng:
- [x] Trang chủ hiển thị rõ ràng 3 độ khó **"18"**, **"36"**, **"Asian"**.
- [x] Âm thanh Web Audio API hoạt động tốt.
- [x] Cơ chế thanh cảnh giác và 3 lượt bị phát hiện hoạt động đúng luật.
- [x] Hiển thị danh hiệu khi thắng/thua và lưu tiến độ bằng `localStorage`.

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/3f0d4109-954b-4029-b93a-2a1d231113c0" />

<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/21bbeb85-5e8f-4306-ab29-0041166f7c0d" />

---

## Tổng kết
- **Kết quả đạt được:** Hoàn thành ứng dụng **Đạo Chích Đại Hiệp** chạy mượt trên Android.
