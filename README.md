# Đạo Chích Đại Hiệp (Stealth Thief Game)

## 1. Giới thiệu & Ý tưởng
**Đạo Chích Đại Hiệp** là trò chơi hành động lén lút lấy cảm hứng từ không khí đêm phố Việt Nam — nền trời xanh thẫm (`#0B132B`, `#1C2541`) hòa cùng ánh đèn đường vàng ấm áp (`#F4D35E`, `#EE964B`). Trò chơi kết hợp yếu tố hài hước đời thường, phản xạ nhanh và cơ chế cảnh giác tăng dần theo từng lần bị phát hiện.

- **Âm thanh tổng hợp bằng Web Audio API** (không dùng file MP3 bên ngoài): tiếng bước chân khẽ, tiếng "tách/sột soạt" khi hành nghề thành công, tiếng chó giữ nhà sủa, còi xe máy, còi báo động công an và nhạc hiệu thắng/thua.
- **Cơ chế cảnh giác chung (0% – 100%)**: mỗi lần trộm thành công đều khiến thanh cảnh giác tăng nhẹ; tối đa **3 lần bị phát hiện là thua**. Sau mỗi lần lộ mặt, mức cảnh giác nền và độ nhạy của xóm ngõ sẽ tăng cao hơn (`0% → 24% → 48%`).

---

## 2. Ba chế độ chơi

### Chế độ "18" — Móc Túi
- **Lối chơi:** Di chuyển dọc phố đêm đông người, chạm giữ mô phỏng **2 ngón tay** (hoặc click giữ chuột / phím `Space`) vào vùng túi đang phát sáng của người đi đường để rút đồ (*ví tiền, điện thoại, nhẫn vàng, đồng hồ, tai nghe, dây chuyền*).
- **Yếu tố bất lợi:** Người đi đường bất ngờ quay đầu (`?` → `!!`), ổ gà / rào chắn, camera an ninh quét ngang và xe máy chạy vụt qua làm giật mình.
- **Mục tiêu:** Chọn **6 / 9 / 12** món đồ.

### Chế độ "36" — Trộm Dép
- **Bản đồ:** Lưới **6 × 6** gồm 36 ngôi nhà mang tên thơ mộng đậm chất đời thường Việt Nam (*Hẻm Hoa Giấy, Nhà Cô Ba Tạp Hóa, Quán Trà Đá Đầu Ngõ, Tiệm Cắt Tóc Gió Lùa, Nhà Bác Tổ Trưởng, Sân Phơi Đêm Trăng...*).
- **Lối chơi:** Lẻn qua từng hiên nhà để gom dép tổ ong, dép lào, sneaker, dép quai hậu, dép cá mập, dép bông. Tránh **chó giữ nhà sủa**, **đèn cảm biến bật sáng**, **người nhà mở cửa** và **người trông nhà** ở các ngôi nhà không có dép.
- **Mục tiêu:** Chọn **9 / 12 / 18** đôi dép.

### Chế độ "ASIAN" — Tổng Hợp
- **Bản đồ:** Lưới **5 × 5** gồm:
  - **Cột giữa (1 × 5):** Con đường thực hiện cơ chế **móc túi** như chế độ "18".
  - **Hai bên đường (2 × 5 mỗi bên = 20 căn nhà):** Thực hiện cơ chế **trộm dép** như chế độ "36".
- **Mục tiêu (móc túi / đôi dép):** Chọn **3/6**, **6/12**, **9/18**.

---

## 3. Hệ thống Danh hiệu & Danh hiệu ẩn (Tổng cộng: 19 danh hiệu)

### A. Danh hiệu chiến thắng (9 danh hiệu)

| Chế độ | Mốc hoàn thành | Danh hiệu |
| :--- | :--- | :--- |
| **18** | 6 món | Bàn Tay Gió Thoảng Phố Đêm |
| **18** | 9 món | Nghệ Nhân Móc Ví Không Đổ Mồ Hôi |
| **18** | 12 món | Huyền Thoại Hai Ngón Xuyên Màn Đêm |
| **36** | 9 đôi | Đôi Chân Trần Giữa Đêm Trường |
| **36** | 12 đôi | Ông Hoàng Tổ Ong Xóm Bóng Tối |
| **36** | 18 đôi | Bóng Ma Kho Dép Cả Khu Phố |
| **ASIAN** | 3/6 | Tân Binh Phố Cổ Hai Tay Đều Trội |
| **ASIAN** | 6/12 | Hiệp Sĩ Bóng Đêm Đa Năng Vô Đối |
| **ASIAN** | 9/18 | Đại Tông Sư Ngõ Nhỏ Lẫm Liệt |

### B. Danh hiệu khi bị bắt — phát hiện 3 lần (9 danh hiệu)

| Chế độ | Danh hiệu |
| :--- | :--- |
| **18** | Bàn Tay Vàng Trong Làng Bị Tóm |
| **18** | Chạy Không Kịp Quần — Đồn Chờ Sẵn |
| **18** | Cầm Nhầm Ví Anh Dân Phòng |
| **36** | Chó Rượt Mất Cả Dép Nhà Mình |
| **36** | Đèn Bật Sáng — Cười Trừ Đi Về |
| **36** | Bác Tổ Trưởng Ghi Sổ Nam Tào |
| **ASIAN** | Vừa Móc Ví Vừa Dẫm Dép — Tự Lộ |
| **ASIAN** | Chó Sủa Bên Trái, Dân Phòng Bên Phải |
| **ASIAN** | Bỏ Nghề Về Bán Trà Đá Cho Lành |

### C. Danh hiệu ẩn (Easter Egg — 1 danh hiệu)
Hoàn thành đủ cả 3 mốc mục tiêu (**9, 12 và 18** đôi dép) ở chế độ **"36"** (tiến độ lưu bền vững bằng `localStorage`) để mở khóa danh hiệu đặc biệt:

> **"Thanh Hóa mảnh đất anh hùng, 12 đôi dép mất cùng một đêm"**

---

## 4. Công nghệ sử dụng
- **Ứng dụng Android:** Kotlin + `WebView` thuần của Android SDK (`android.app.Activity`), không phụ thuộc thư viện ngoài. Bật JavaScript, `domStorageEnabled` cho `localStorage` và chế độ toàn màn hình (Immersive Mode).
- **Trò chơi đa nền tảng:**
  - Bản độc lập đóng gói APK: `android/app/src/main/assets/index.html` (HTML5 Canvas, CSS3, JavaScript thuần, Web Audio API — không dùng ảnh/âm thanh bên ngoài).
  - Bản xem trước web tương tác trực tiếp: React 19 + TypeScript + Tailwind CSS + Vite (`src/`).

---

## 5. Cấu trúc thư mục Android Studio
```text
android/
├── settings.gradle.kts
├── build.gradle.kts
├── gradle.properties
└── app/
    ├── build.gradle.kts
    ├── proguard-rules.pro
    └── src/main/
        ├── AndroidManifest.xml
        ├── assets/
        │   └── index.html        # Game HTML5/CSS/JS + Web Audio API độc lập
        ├── java/com/daochich/daihiep/
        │   └── MainActivity.kt   # Activity WebView toàn màn hình
        └── res/
            ├── drawable/ic_launcher_foreground.xml
            ├── mipmap-anydpi-v26/ic_launcher.xml
            ├── mipmap-anydpi-v26/ic_launcher_round.xml
            └── values/ (colors.xml, strings.xml, themes.xml)
```

---

## 6. Hướng dẫn chạy & Build APK

### Chạy trên Android Studio
1. Mở **Android Studio** → chọn **Open** → trỏ tới thư mục `android/` trong dự án.
2. Đợi Gradle đồng bộ hoàn tất (không cần tải thư viện bên ngoài như AppCompat hay Material).
3. Kết nối thiết bị thật hoặc bật máy ảo Android (API 24+), nhấn **Run** (`Shift + F10`) để chơi.
4. Xuất file APK: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

### Chạy bản web tương tác
```bash
npm install
npm run dev
```

---

## 7. Thông tin tác giả
- **Họ và tên:** `[Điền họ và tên]`
- **MSSV:** `[Điền mã số sinh viên]`
- **Lớp:** `[Điền tên lớp]`
- **Giảng viên hướng dẫn:** `[Điền tên giảng viên nếu có]`
