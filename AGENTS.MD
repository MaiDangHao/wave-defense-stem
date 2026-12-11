# AGENTS.MD — Hướng dẫn cộng tác & Quy ước kỹ thuật

Tài liệu này quy định kiến trúc, quy ước mã nguồn và quy trình kiểm thử cho dự án **Wave Defense: Thành Trì Tri Thức**.

---

## 1. Tài liệu tham chiếu cốt lõi
Trước khi thay đổi lớn, luôn đối chiếu 4 tài liệu trong thư mục gốc:
- `GOAL.md` — Tầm nhìn, mục tiêu học thuật Sinh + Toán và phạm vi MVP.
- `SPEC.md` — Đặc tả hệ tọa độ $Oxy$, cơ chế 3 tháp, 3 mầm bệnh + Boss, Trí nhớ miễn dịch, 6 wave và Chế độ Học thuật.
- `PLAN.md` — Lộ trình triển khai 5 giai đoạn.
- `TASK.md` — Checklist công việc cần cập nhật trạng thái `[x]` khi hoàn thành từng hạng mục.

---

## 2. Tech Stack & Lệnh chuẩn
- **Framework:** React 19 + TypeScript + Vite 8 + HTML5 Canvas 2D.
- **Linter:** Oxlint (`.oxlintrc.json`).
- **Các lệnh thường dùng:**
  - `npm run dev` — Chạy máy chủ phát triển Vite.
  - `npm run lint` — Kiểm tra lint toàn dự án với Oxlint.
  - `npm run build` — Kiểm tra TypeScript (`tsc -b`) và đóng gói production (`vite build`).

---

## 3. Quy ước kiến trúc
1. **Tách biệt Simulation Engine và React UI:**
   - Logic mô phỏng (`src/game/`) **không** import React hay truy cập DOM trực tiếp; chỉ làm việc với dữ liệu thuần TypeScript (`GameState`, `dt`, hàm cập nhật thuần/rõ ràng).
   - Lớp vẽ (`src/game/render/`) chỉ đọc state và vẽ lên `CanvasRenderingContext2D`.
   - React (`src/components/`, `src/App.tsx`) chịu trách nhiệm HUD, panel điều khiển tháp, modal kiến thức và gọi action vào engine.
2. **Hệ tọa độ Toán học ($Oxy$):**
   - Toàn bộ logic game dùng tọa độ thế giới $Oxy$ chuẩn toán học: $x \in [-10, 10]$, $y \in [-6, 6]$, trục $Oy$ **hướng lên trên**.
   - Việc đảo chiều trục $y$ của Canvas chỉ được phép thực hiện duy nhất trong bộ chuyển đổi `worldToScreen` / `screenToWorld` ở `src/game/math.ts`.
3. **Dữ liệu tách biệt khỏi logic (`src/data/`):**
   - Thông số tháp, mầm bệnh, kịch bản wave, đường đi bản đồ và thẻ kiến thức Sinh–Toán được lưu tại `src/data/` để dễ cân bằng mà không phải sửa engine.
4. **Hiệu năng & An toàn vòng lặp:**
   - Giới hạn `dt = Math.min(rawDt, 0.05)` trong `requestAnimationFrame` để tránh lỗi xuyên vật thể khi chuyển tab.
   - Không tạo state React mới ở mỗi frame 60 FPS; chỉ đồng bộ HUD snapshot về React theo chu kỳ hợp lý (~10–15 Hz) hoặc ngay khi có sự kiện người dùng / thay đổi quan trọng.

---

## 4. Quy chuẩn Code & Học thuật
- **Ngôn ngữ hiển thị UI:** Tiếng Việt có dấu, rõ ràng, dễ hiểu cho học sinh/người chơi.
- **Ngôn ngữ mã nguồn (tên file, biến, hàm, type):** Tiếng Anh chuẩn, ngắn gọn, nhất quán (`camelCase` cho biến/hàm, `PascalCase` cho component/type, `UPPER_SNAKE_CASE` cho hằng số).
- **Tính chính xác học thuật:**
  - Công thức hiển thị trong Chế độ Học thuật phải khớp 100% với phép tính thực tế trong `src/game/math.ts` (không hiển thị công thức minh họa giả).
  - Tương tác miễn dịch (khắc chế Vi khuẩn/Virus/Độc tố, gắn cờ kháng thể, Trí nhớ miễn dịch) phải thể hiện trực quan trên Canvas và phản ánh đúng trong số liệu sát thương.

---

## 5. Tiêu chuẩn hoàn thành (Definition of Done)
- Cập nhật trạng thái tương ứng trong `TASK.md`.
- `npm run lint` và `npm run build` đều pass không lỗi.
- Đã kiểm thử luồng chơi thực tế trên trình duyệt khi có thay đổi về Canvas hoặc UI.
