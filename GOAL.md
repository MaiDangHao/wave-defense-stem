# GOAL — Wave Defense: Thành Trì Tri Thức 3D

## 1. Tầm nhìn sản phẩm
Xây dựng **Wave Defense: Thành Trì Tri Thức 3D** — tựa game thủ thành phong cách **Kingdom Rush** giáo dục STEM chạy mượt 60 FPS trên trình duyệt, kết hợp liên môn **Sinh học (Hệ Miễn Dịch)** và **Toán học (Mặt phẳng tọa độ $Oxy$, Hình học & Hàm số)** trong không gian **3D Bio-Lab Diorama**.

- **Sinh học** trả lời câu hỏi *"Dùng tế bào nào để khắc chế mầm bệnh nào?"*
- **Toán học / Tọa độ** trả lời câu hỏi *"Đặt ở tọa độ nào và căn chỉnh hình tròn / hình quạt / quỹ đạo parabol ra sao để tối ưu hỏa lực?"*

---

## 2. Mục tiêu học thuật (Learning Outcomes)
1. **Sinh học — Hệ Miễn Dịch:**
   - Phân biệt **Vi khuẩn**, **Virus** (tự nhân bản), **Độc tố** (làm chậm tháp xung quanh) và **Siêu mầm bệnh (Boss)**.
   - Hiểu vai trò **Đại thực bào**, **Tế bào B** (kháng thể & opsonin hóa +25% sát thương), **Tế bào T** (ngắt nhân bản Virus), **Bạch cầu Tiếp Viện** và **Trí nhớ miễn dịch** 3 cấp (+30% sát thương).
2. **Toán học — Tọa độ & Hình học $Oxy$:**
   - Đọc tọa độ $(a, b)$ trên cả 4 góc phần tư $Oxy$ phối màu trực quan.
   - Ứng dụng bất phương trình **hình tròn** $(x-a)^2+(y-b)^2 \le R^2$, **hình quạt** ($d \le R, |\angle\vec{v}-\alpha| \le \theta/2$), **quỹ đạo hàm số parabol** và khoảng cách Euclidean $d$.
   - Ôn luyện qua **Mini Quiz Sinh–Toán** (+45 ATP mỗi Wave) và **Sổ tay Tri Thức**.

---

## 3. Lộ trình Milestone & Trạng thái
- [x] **M1 — Lõi Simulation Engine $Oxy$:** Hệ tọa độ $Oxy$ chuẩn toán học, 3 tháp miễn dịch Lv1–Lv3, 3 mầm bệnh + Boss, Trí nhớ miễn dịch, 6 Wave.
- [x] **M2 — 3D Bio-Lab Diorama & Bộ Sprite Chibi Kingdom Rush:** Three.js + React Three Fiber + Bloom chọn lọc, 3 Sân đấu 3D đổi live, 4 góc phần tư đa sắc, bộ sprite Chibi tách nền (Thành Trì, 3 Tế bào, 4 Mầm bệnh, Bạch cầu Tiếp viện, Đại Tướng T-Cyto) & con trỏ chuột riêng.
- [x] **M3 — Gameplay chuẩn Kingdom Rush:** Tướng Anh Hùng **Đại Tướng T-Cyto** điều khiển tự do (`H`), 2 kỹ năng chủ động (`[1]` Bão Kháng Thể AoE, `[2]` Tiếp Viện Bạch Cầu chặn đường), chấm điểm **1★–3★**, chữ sát thương 3D & rung camera.
- [x] **M4 — Đa bản đồ, Portal, Tài khoản & Âm thanh:** 3 bản đồ chiến trường $Oxy$, 3 chế độ chơi (*Chiến dịch*, *Vô tận Endless*, *Boss Rush*), Landing Page + Mode Menu, Đăng nhập/Đăng ký/Đăng xuất (SHA-256), lưu tiến độ & thành tựu riêng theo tài khoản, Web Audio DSP (SFX + BGM thích ứng), Hướng dẫn nhanh 3 bước.
