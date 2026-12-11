# SPEC — Wave Defense: Thành Trì Tri Thức

## 1. Kiến trúc kỹ thuật
- **Stack:** React 19 + TypeScript + Vite 8 + HTML5 Canvas 2D.
- **Tách lớp rõ ràng:**
  - `src/game/` — Core Simulation Engine thuần TypeScript (không phụ thuộc React): hệ tọa độ, hình học, vòng lặp `update(dt)`, hệ thống tháp, đạn, mầm bệnh, wave, trí nhớ miễn dịch.
  - `src/game/render/` — Canvas 2D Renderer: lưới $Oxy$, đường đi, vùng hình học (tròn, quạt, quỹ đạo hàm), đơn vị miễn dịch, mầm bệnh, hiệu ứng hạt & lớp phủ học thuật.
  - `src/components/` — React UI & HUD: thanh trạng thái (ATP, HP, Wave, Tốc độ), bảng chọn/chỉnh thông số tháp, bảng khắc chế & Trí nhớ miễn dịch, thẻ kiến thức sau wave, màn hình Menu / Victory / Defeat.
  - `src/data/` — Cấu hình dữ liệu (thông số tháp, bảng khắc chế, định nghĩa 6 wave, kho thẻ kiến thức Sinh + Toán).

---

## 2. Hệ tọa độ & Bản đồ ($Oxy$)
- **Hệ quy chiếu toán học:**
  - Mặt phẳng tọa độ chuẩn $Oxy$ với gốc $O(0, 0)$ ở tâm bản đồ: $x \in [-10, 10]$, $y \in [-6, 6]$ (trục $Oy$ hướng lên trên đúng chuẩn Toán học).
  - Tầng chuyển đổi `worldToScreen(x, y)` và `screenToWorld(px, py)` xử lý ánh xạ mượt theo kích thước Canvas.
  - Hiển thị tọa độ con trỏ chuột theo thời gian thực dạng `(x, y)` khi di chuột trên bản đồ.
- **Đường đi mầm bệnh (Path):**
  - Chuỗi các điểm mốc (waypoints) có tọa độ nguyên rõ ràng (ví dụ từ $(-10, 3) \to (-4, 3) \to (-4, -3) \to (3, -3) \to (3, 2) \to (9, 2)$) dẫn tới **Thành Trì (Cơ quan đích)** ở $(9, 2)$.
  - Không cho đặt tháp đè lên đường đi (khoảng cách từ tâm tháp đến các đoạn đường $\ge 0.85$ đơn vị) hoặc đè lên tháp khác ($\ge 1.1$ đơn vị).

---

## 3. Hệ thống Tháp (Tế bào Miễn dịch) × Cơ chế Toán học

| Tháp | Vai trò Sinh học | Cơ chế Toán / Tọa độ | Khắc chế chính |
| :--- | :--- | :--- | :--- |
| **Đại thực bào** *(Macrophage)* | Thực bào tầm gần, giữ chân mầm bệnh | **Hình tròn:** $(x - a)^2 + (y - b)^2 \le R^2$. Tự động tấn công diện rộng / ưu tiên mục tiêu gần nhất theo khoảng cách $d$. | **Vi khuẩn** ($\times 1.6$), làm chậm 20% trong 1.5s |
| **Tế bào B** *(B-Cell)* | Phóng kháng thể trung hòa & đánh dấu mục tiêu (Opsonize) | **Quỹ đạo hàm số:** Bắn luồng kháng thể xuyên mục tiêu theo đường thẳng hoặc cung parabol tùy chỉnh góc hướng $\alpha$ và độ cong $k$ trong pha Chuẩn bị. | **Độc tố** ($\times 1.75$), gắn dấu **Kháng thể** (+25% sát thương nhận vào trong 4s) |
| **Tế bào T** *(T-Cell)* | Truy kích chính xác mục tiêu nhiễm virus | **Hình quạt (Sector):** Kiểm tra $d \le R$ và góc lệch $|\angle(\vec{v}, \vec{u}_\alpha)| \le \theta/2$. Người chơi xoay hướng $\alpha$ để bao phủ góc chiến lược. | **Virus** ($\times 1.8$), ngắt quá trình nhân bản của Virus |

- **Nâng cấp (3 cấp độ — Lv1 → Lv3):**
  - Dùng **ATP** để nâng cấp tháp đã đặt: tăng sát thương, mở rộng bán kính $R$ / góc mở $\theta$ / số lần xuyên mục tiêu, và mở khóa hiệu ứng mạnh hơn.
  - Có thể **bán/thu hồi tháp** (hoàn 70% tổng ATP đã đầu tư) trong pha Chuẩn bị hoặc trong trận.

---

## 4. Hệ thống Mầm bệnh (Kẻ địch)
1. **Vi khuẩn (Bacteria):**
   - Tốc độ trung bình, máu khá, thường đi theo cụm.
   - Dễ bị tiêu diệt bởi **Đại thực bào**; nhận sát thương bình thường từ Tế bào B/T.
2. **Virus:**
   - Di chuyển nhanh, máu thấp–trung bình.
   - **Cơ chế đặc biệt:** Sau mỗi $T$ giây sống sót (nếu không bị Tế bào T bắn trúng), Virus có thể **nhân bản** tạo thêm 1 bản sao nhỏ máu thấp.
3. **Độc tố (Toxin):**
   - Máu trung bình, có hào quang gây **suy giảm tốc độ bắn (-25%)** cho tháp ở gần nếu không bị trung hòa.
   - Bị **Tế bào B** khắc chế mạnh và xóa hào quang khi dính kháng thể.
4. **Siêu mầm bệnh (Boss — Wave 6):**
   - Máu rất cao, định kỳ phát tán Độc tố hoặc triệu hồi Virus nhỏ. Đòi hỏi phối hợp gắn cờ Tế bào B + dồn sát thương từ Đại thực bào & Tế bào T.

---

## 5. Cơ chế Trí nhớ miễn dịch (Immune Memory)
- Theo dõi 3 thanh tiến độ riêng cho: **Vi khuẩn**, **Virus**, **Độc tố**.
- Khi tiêu diệt mầm bệnh, điểm trí nhớ của loại đó tăng lên (Cấp 0 → 1 → 2 → 3).
- Hiệu quả tích lũy xuyên suốt trận đấu:
  - **Cấp 1:** +10% sát thương lên loại mầm bệnh đó.
  - **Cấp 2:** +20% sát thương & +10% tốc độ bắn của tháp khắc chế.
  - **Cấp 3 (Miễn dịch bền vững):** +30% sát thương & +15% tốc độ bắn của tháp khắc chế.

---

## 6. Vòng lặp chơi & Thiết kế Wave (6 Wave MVP)
- **Trạng thái game:** `MENU` → `PREP` ↔ `WAVE` → `WAVE_SUMMARY` → `VICTORY` / `DEFEAT`.
- **Kinh tế khởi đầu:** `220 ATP`, `20 HP` Thành Trì.
- **Lộ trình 6 Wave:**
  1. **Wave 1 — Xâm nhập đầu tiên:** Chỉ gồm **Vi khuẩn** (làm quen tọa độ $Oxy$, hình tròn Đại thực bào).
  2. **Wave 2 — Làn sóng Độc tố:** Vi khuẩn + **Độc tố** (giới thiệu Tế bào B & quỹ đạo kháng thể).
  3. **Wave 3 — Báo động Virus:** **Virus** tốc độ cao + Vi khuẩn (giới thiệu Tế bào T & vùng hình quạt).
  4. **Wave 4 — Phối hợp đa mầm bệnh:** Cả 3 loại xuất hiện xen kẽ theo cụm (tối ưu giao điểm vùng phủ).
  5. **Wave 5 — Bùng phát diện rộng:** Mật độ cao, Virus nhân bản nhanh, kiểm tra sức mạnh Trí nhớ miễn dịch.
  6. **Wave 6 — Siêu mầm bệnh (Boss):** Boss + hộ vệ cả 3 loại.

---

## 7. Chế độ Học thuật (Academic Mode Toggle)
- Nút gạt **Chế độ Học thuật (Bật mặc định)** trên thanh trên cùng:
  - **Khi Bật:** Hiển thị hệ trục $Oxy$ đánh số rõ ràng, công thức toán học ngay cạnh tháp đang chọn (VD: $(x+2)^2 + (y-1)^2 \le 2.5^2$, góc $\alpha = 45^\circ, \theta = 70^\circ$), đường nối khoảng cách $d$ tới mục tiêu đang bắn, và bảng giải thích nhanh Sinh–Toán.
  - **Khi Tắt:** Giữ lưới mờ tối giản, ẩn công thức chữ để tăng độ thoáng màn hình.
- **Thẻ Kiến thức sau mỗi Wave (`WAVE_SUMMARY`):** Hiển thị gọn 2 ý (1 Sinh học + 1 Toán học) gắn trực tiếp với wave vừa vượt qua, kèm nút *Tiếp tục Chuẩn bị*.
