# Wave Defense: Thành Trì Tri Thức 3D

**Link chơi trực tuyến (Cloudflare Workers + D1):** https://wave-defense-stem.dangtrung78.workers.dev  
**Mã nguồn GitHub:** https://github.com/MaiDangHao/wave-defense-stem

Tựa game web **Thủ thành 3D phong cách Kingdom Rush** giáo dục STEM liên môn **Sinh học (Hệ Miễn Dịch)** × **Toán học (Mặt phẳng tọa độ $Oxy$, Hình học & Hàm số)**, được phát triển hoàn chỉnh theo mô hình **3 phân hệ Web Game** (Cổng thông tin Portal · Màn hình chơi game 3D SPA · Trang Quản trị Admin CMS), hỗ trợ đa nền tảng **Desktop & Mobile (Force Fullscreen + Xoay ngang)**.

---

## 1. Trò chơi sẽ chơi ra sao? (Luồng chơi & Cơ chế)

### Luồng trải nghiệm đầy đủ
1. **Trang chủ (Landing Page) & Cổng Chế Độ (Mode Menu):**
   - Nghe nhạc nền **Lo-fi Chill** dịu nhẹ, xem Banner Thông báo hệ thống từ Admin/Giáo viên, đăng nhập hoặc chơi ngay dạng Khách (Guest).
   - Chọn **1 trong 3 Bản đồ $Oxy$** tăng dần độ khó (*Khu 1: Cửa Ngõ Mạch Máu*, *Khu 2: Ngã Tư Bạch Huyết*, *Khu 3: Đầm Lầy Độc Tố*) và **1 trong 3 Chế độ chơi** (*Chiến Dịch 6 Wave*, *Sinh Tồn Vô Tận*, *Thử Thách Boss Rush*).
   - Dùng **Sao (★)** kiếm được để nâng cấp vĩnh viễn trong **🌳 Cây Công Nghệ Miễn Dịch**, làm **📅 Nhiệm vụ Hàng ngày**, nhập **🎁 Giftcode STEM** (`STEM2026`, `TCYTO`), hoặc tạo **🌐 Phòng Đấu Điểm Online (mã 6 ký tự)** thi đua cùng bạn bè.
2. **Pha Chuẩn Bị (PREP) — Trinh sát & Dàn trận trên mặt phẳng $Oxy$:**
   - Xem bảng **🔭 Trinh Sát Wave** để biết trước số lượng Vi khuẩn / Virus / Độc tố / Boss sắp xuất hiện.
   - Dùng năng lượng **ATP** đặt 3 loại tế bào phòng thủ lên các vị trí chiến lược trên tọa độ $Oxy$, xoay **góc hướng $\alpha$** (Tế bào B, T) và chỉnh **độ cong Parabol $k$** (Tế bào B).
   - Làm **Mini Quiz Sinh–Toán** mỗi đợt để nhận thêm **+45 / +55 / +65 ATP**, hoặc dùng ATP **🔧 Sửa Thành Trì (+3 HP)** khi cần.
3. **Pha Chiến Đấu (WAVE) — Giao tranh 3D thời gian thực:**
   - Điều động tự do **Hero Đại Tướng T-Cyto** (phím **`H`** hoặc click trực tiếp lên tướng) để chặn quái và tung chiêu **Sóng Diệt Virus**.
   - Kích hoạt 2 kỹ năng chủ động: **`[1]` Bão Kháng Thể** (nổ AoE + gắn cờ Opsonin hóa) và **`[2]` Tiếp Viện Bạch Cầu** (triệu hồi 2 chiến binh chặn đường).
   - **⚠ Thử Thách Boss STEM (Boss Quiz):** Mỗi khi **Siêu Mầm Bệnh (Boss)** xuất hiện, chiến trường tạm dừng và hiện câu hỏi STEM — **trả lời ĐÚNG tiêu diệt Boss ngay lập tức**, **trả lời SAI/bỏ qua Boss đột biến (+35% HP, hồi đầy máu, +20% tốc độ)**!
4. **Tổng kết trận đấu & Tiến triển lâu dài:**
   - Cuối trận hiển thị **Phiếu Đánh Giá Năng Lực STEM**, **📊 Báo cáo đóng góp sát thương (%) từng đơn vị**, chấm **1★–3★**, tự động lưu **📜 Lịch sử 15 trận gần nhất** và ghi danh lên **🏆 Bảng Xếp Hạng Online (Cloudflare D1)**.

---

## 2. Người chơi học được gì? (Giá trị học thuật STEM)

### 🧬 Môn Sinh học — Hệ Miễn Dịch Người
- **Phân biệt 3 tác nhân gây bệnh + Đột biến:** Vi khuẩn (chạy nhanh), Virus (ký sinh tự nhân bản), Độc tố (giảm tốc tháp xung quanh) và Boss đột biến kháng nguyên.
- **Cơ chế khắc chế & Miễn dịch Bẩm sinh vs Thích ứng:**
  - *Đại thực bào* (miễn dịch bẩm sinh): thực bào tầm gần, làm chậm, khắc chế **Vi khuẩn**.
  - *Tế bào B* (miễn dịch thể dịch): phóng kháng thể trung hòa **Độc tố** và **Opsonin hóa** (gắn cờ tăng +25% sát thương toàn đội hình).
  - *Tế bào T & Hero Đại Tướng T-Cyto CD8+* (miễn dịch tế bào): truy kích chuẩn xác, ngắt chu kỳ nhân bản của **Virus**.
- **Trí nhớ miễn dịch & Vắc-xin:** Tiêu diệt càng nhiều mầm bệnh cùng loại, Trí nhớ miễn dịch nâng cấp 1→3 (tăng tới **+30% sát thương**), mô phỏng trực quan đáp ứng miễn dịch thứ phát.
- **Chuyển hóa năng lượng ATP:** Hiểu vai trò ATP (do Ti thể tạo ra) thông qua quản lý tài nguyên xây/nâng cấp tháp và nhánh Cây Công Nghệ *Dự Trữ Ti Thể*.

### 📐 Môn Toán học — Hệ tọa độ $Oxy$, Hình học & Hàm số
- **Mặt phẳng tọa độ $Oxy$ 4 góc phần tư:** Đọc và định vị nhanh tọa độ $(a, b)$ âm/dương với $x \in [-10, 10], y \in [-6, 6]$.
- **Hình tròn & Khoảng cách Euclidean:** Đại thực bào dùng bất phương trình $(x-a)^2 + (y-b)^2 \le R^2$ và khoảng cách $d = \sqrt{(x-a)^2 + (y-b)^2}$ hiển thị công thức thực trực tiếp khi chơi.
- **Hàm số Đường thẳng & Parabol:** Tế bào B bắn theo quỹ đạo $v(u) = k \cdot u(u - L) \cdot 0.45$; người chơi trực tiếp xoay góc $\alpha$ và chỉnh độ cong $k$ để quét trúng mục tiêu ôm theo khúc cua.
- **Hình quạt tròn (Circular Sector):** Tế bào T phủ vùng $d \le R$ và $|\angle(\vec{v}, \vec{u}_\alpha)| \le \theta/2$, diện tích $S = \pi R^2 \cdot (\theta / 360^\circ)$.
- **Thực hành chủ động:** Bộ **20 câu Quiz chuyên sâu + Bộ sinh Bài toán $Oxy$ động vô hạn** (chọn lọc môn Sinh/Toán, 3 mức độ khó) cùng **🧪 Phòng Lab Tương Tác $Oxy$** ngay trong Sổ tay Tri Thức.

---

## 3. Đánh giá trò chơi (Self-Assessment)

### Điểm mạnh nổi bật
- **Học qua chơi thực chất (Learning by Doing):** Kiến thức Sinh học & Toán học không bị gắn ghép gượng ép mà là *cơ chế sống còn* để thắng trận (chọn đúng tế bào khắc chế, căn đúng tọa độ $Oxy$, giải Boss Quiz để hạ Boss).
- **Đầy đủ 3 phân hệ Web Game hiện đại:**
  1. *Web Portal:* Landing Page, Tài khoản (SHA-256), Banner thông báo, Sổ tay Tri Thức + Phòng Lab $Oxy$.
  2. *In-game SPA 3D:* 3 bản đồ, 3 chế độ, 3D Bio-Lab 60 FPS, animation nhún nhảy/giật bắn/trúng đòn, Cây Công Nghệ bằng Sao, Trinh sát Wave, Sửa Thành, Báo cáo sát thương, Hồ sơ + Nhiệm vụ ngày + Lịch sử + Giftcode, BXH Online & Phòng 6 ký tự.
  3. *Admin / Teacher CMS:* Trang Quản trị (`🛡️ Admin`) đọc/ghi trực tiếp Cloudflare D1 — thống kê lượt chơi/điểm trung bình, xóa điểm gian lận, quản lý phòng Online, phát Banner thông báo và tạo mã Giftcode lớp học.
- **Triển khai Serverless & Đa nền tảng:** Chạy trực tiếp trên Cloudflare Workers + D1 toàn cầu, hỗ trợ PC và Mobile (tự động ép Fullscreen + Khóa xoay ngang Landscape, có PWA `manifest.json` cài như App).

### Hạn chế & Hướng phát triển tiếp theo
- **Giới hạn trình duyệt iOS Safari:** Apple chặn API `screen.orientation.lock` và Fullscreen trên web Safari iPhone (khắc phục bằng hướng dẫn *Thêm vào Màn hình chính* PWA hoặc xoay máy vật lý).
- **Đồng bộ Tài khoản lên D1:** Hiện tài khoản đăng nhập lưu cục bộ (`localStorage` + SHA-256) còn BXH/Phòng/Giftcode/Thông báo lưu trên Cloudflare D1; phiên bản sau có thể đưa cả Auth & tiến độ sao lên D1 để đăng nhập xuyên thiết bị.

---

## 4. Công nghệ & Lệnh triển khai

- **Frontend:** React 19, TypeScript, Vite 8, Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), Zustand, Web Audio API.
- **Backend & Cloud:** Cloudflare Workers, Cloudflare D1 (SQLite Serverless), PWA Manifest.

```bash
npm install                                                                      # Cài dependencies
npm run dev                                                                      # Chạy local dev server
npm run lint                                                                     # Kiểm tra Oxlint (0 lỗi)
npm run build                                                                    # Kiểm tra TypeScript & build production
npx wrangler d1 execute wave-defense-db --remote --file=migrations/0001_init.sql # Khởi tạo D1 bảng BXH & Phòng
npx wrangler d1 execute wave-defense-db --remote --file=migrations/0002_admin_and_giftcodes.sql # Bảng Admin & Giftcode
npx wrangler deploy                                                              # Deploy lên Cloudflare Workers
```
