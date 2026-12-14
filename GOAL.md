# GOAL — Wave Defense: Thành Trì Tri Thức 3D

## 1. Tầm nhìn sản phẩm
Xây dựng **Wave Defense: Thành Trì Tri Thức 3D** — hệ thống Web Game giáo dục STEM hoàn chỉnh 3 phân hệ (Portal · In-game 3D SPA · Admin CMS) theo phong cách **Kingdom Rush**, kết hợp liên môn **Sinh học (Hệ Miễn Dịch)** và **Toán học (Mặt phẳng tọa độ $Oxy$, Hình học & Hàm số)** trong không gian **3D Bio-Lab Diorama**, triển khai trực tuyến trên **Cloudflare Workers + D1** và hỗ trợ đa nền tảng **Desktop & Mobile (Fullscreen Landscape)**.

- **Sinh học** trả lời câu hỏi *"Dùng tế bào nào để khắc chế mầm bệnh nào?"*
- **Toán học / Tọa độ** trả lời câu hỏi *"Đặt ở tọa độ nào và căn chỉnh hình tròn / hình quạt / quỹ đạo parabol ra sao để tối ưu hỏa lực?"*

---

## 2. Mục tiêu học thuật (Learning Outcomes)
1. **Sinh học — Hệ Miễn Dịch:**
   - Phân biệt **Vi khuẩn**, **Virus** (tự nhân bản), **Độc tố** (làm chậm tháp xung quanh) và **Siêu mầm bệnh (Boss)** đột biến kháng nguyên.
   - Hiểu cơ chế khắc chế giữa **Đại thực bào** (Miễn dịch bẩm sinh), **Tế bào B** (kháng thể & Opsonin hóa +25% sát thương), **Tế bào T** & **Hero Đại Tướng T-Cyto CD8+** (Miễn dịch thích ứng, ngắt nhân bản Virus), **Bạch cầu Tiếp Viện** và **Trí nhớ miễn dịch** 3 cấp (+30% sát thương — nguyên lý Vắc-xin).
2. **Toán học — Tọa độ & Hình học $Oxy$:**
   - Đọc tọa độ $(a, b)$ trên cả 4 góc phần tư $Oxy$ phối màu trực quan ($x \in [-10, 10], y \in [-6, 6]$).
   - Ứng dụng bất phương trình **hình tròn** $(x-a)^2+(y-b)^2 \le R^2$, **hình quạt** ($d \le R, |\angle\vec{v}-\alpha| \le \theta/2$), **quỹ đạo hàm số parabol** $v(u) = k\cdot u(u-L)\cdot 0.45$ và khoảng cách Euclidean $d$.
   - Thực hành trực tiếp qua **Ngân hàng 20 câu Quiz + Bộ sinh Bài toán $Oxy$ động vô hạn**, **⚠ Thử Thách Boss Quiz** (trả lời đúng hạ Boss ngay, sai Boss đột biến +35% HP & hồi đầy máu) và **🧪 Phòng Lab Tương Tác $Oxy$** trong Sổ tay Tri Thức.

---

## 3. Lộ trình Milestone & Trạng thái (Hoàn thành 100%)
- [x] **M1 — Lõi Simulation Engine $Oxy$:** Hệ tọa độ $Oxy$ chuẩn toán học, 3 tháp miễn dịch Lv1–Lv3, 3 mầm bệnh + Boss, Trí nhớ miễn dịch, 6 Wave + Endless + Boss Rush.
- [x] **M2 — 3D Bio-Lab Diorama & Bộ Sprite Chibi Kingdom Rush:** Three.js + React Three Fiber + Bloom chọn lọc, 3 Sân đấu 3D đổi live, sàn đấu $Oxy$ procedural, bộ sprite Chibi tách nền (Hero T-Cyto đỏ Ruby, 3 Tế bào, 4 Mầm bệnh, Bạch cầu Tiếp viện, Thành Trì) & con trỏ chuột game riêng.
- [x] **M3 — Gameplay chuẩn Kingdom Rush & Chiều sâu chiến thuật:** Hero **Đại Tướng T-Cyto** (`H`), 2 kỹ năng chủ động (`[1]` Bão Kháng Thể, `[2]` Tiếp Viện Bạch Cầu), **Cây Công Nghệ Miễn Dịch bằng Sao (5 nhánh)**, **Trinh sát Wave**, **Sửa Thành Trì (+3 HP)**, **Báo cáo sát thương chi tiết**, **Boss Quiz** và chấm điểm **1★–3★**.
- [x] **M4 — Học thuật STEM Đa dạng & Âm thanh Web Audio:** Quiz 20 câu + sinh bài toán $Oxy$ động, lọc môn & 3 mức độ khó, Phòng Lab Tương Tác $Oxy$, Nhiệm vụ STEM trực tiếp từng Wave, Web Audio DSP (SFX chiến đấu + nhạc nền Lo-fi Chill trang chủ + nhạc chiến đấu thích ứng).
- [x] **M5 — Hệ thống Online (Cloudflare Workers + D1) & 3 Phân hệ Web Game:** Deploy trực tuyến `https://wave-defense-stem.dangtrung78.workers.dev`, **Bảng Xếp Hạng Online**, **Phòng Thi Điểm 6 ký tự**, **Trung tâm Chỉ Huy** (Hồ sơ, Avatar, Nhiệm vụ Hàng ngày, Lịch sử 15 trận, Giftcode), **Trang Quản trị Admin CMS** (Thống kê D1, quản lý BXH/Phòng, phát Banner Thông báo, tạo Giftcode).
- [x] **M6 — Game-Studio UI, 3D Combat Animations & Mobile Fullscreen Landscape:** Nâng cấp UI chuẩn game (font `Chakra Petch`, nút 3D bevel, Banner Wave, Vignette HP thấp), animation 3D nhún nhảy/giật bắn/trúng đòn, PWA `manifest.json` và **Cổng ép Toàn màn hình & Xoay ngang (Landscape) trên Mobile**.
