# Wave Defense: Thành Trì Tri Thức 3D

Tựa game **Thủ thành 3D phong cách Kingdom Rush** giáo dục STEM liên môn **Sinh học (Hệ Miễn Dịch)** × **Toán học (Mặt phẳng tọa độ $Oxy$, Hình học & Hàm số)**, xây dựng bằng **React 19 + TypeScript + Vite 8 + Three.js (`@react-three/fiber`) + Zustand**.

---

## Tính năng nổi bật

- **Đấu trường 3D Bio-Lab Diorama 60 FPS:**
  - Hệ tọa độ $Oxy$ chuẩn toán học ($x \in [-10, 10], y \in [-6, 6]$, 4 góc phần tư đa sắc), 3 Chủ đề Sân đấu 3D đổi trực tiếp, chế độ đồ họa **`✦ Cao / ⚡ Mượt`**, bộ đếm FPS và con trỏ chuột game riêng.
- **3 Tế bào Miễn dịch × 3 Cơ chế Toán học (Bộ sprite Chibi Kingdom Rush):**
  - **Đại thực bào** *(Hình tròn $(x-a)^2 + (y-b)^2 \le R^2$)* — khắc **Vi khuẩn**, làm chậm.
  - **Tế bào B** *(Quỹ đạo hàm số thẳng / parabol theo góc $\alpha$, độ cong $k$)* — khắc **Độc tố**, gắn cờ kháng thể (+25% sát thương).
  - **Tế bào T** *(Vùng hình quạt $d \le R, |\angle\vec{v}-\alpha| \le \theta/2$)* — khắc **Virus**, ngắt nhân bản.
- **Cơ chế chiến thuật kiểu Kingdom Rush:**
  - **Tướng Anh Hùng Đại Tướng T-Cyto** điều khiển tự do (nhấn **`H`** hoặc click trực tiếp) với 3 pose hoạt ảnh, tự chặn quái, hồi máu và tung chiêu **Sóng Diệt Virus**.
  - **2 Kỹ năng Chủ động:** **`[1]` Bão Kháng Thể** (nổ AoE gắn cờ) và **`[2]` Tiếp Viện Bạch Cầu** (triệu hồi 2 lính chặn đường có pose đứng/đánh).
  - **3 Bản đồ $Oxy$** (*Cửa Ngõ Mạch Máu*, *Ngã Tư Bạch Huyết*, *Đầm Lầy Độc Tố*) & **3 Chế độ chơi** (*Chiến dịch 6 Wave*, *Vô tận Endless*, *Boss Rush*) kèm chấm điểm **1★–3★**.
- **Học thuật STEM, Tài khoản & Âm thanh:**
  - Nút bật/tắt **Chế độ Học thuật $Oxy$**, **Sổ tay Tri Thức**, **Mini Quiz Sinh–Toán** (+45 ATP), **Trí nhớ miễn dịch** 3 cấp, **Hướng dẫn nhanh 3 bước**.
  - **Đăng nhập / Đăng ký / Đăng xuất** (băm SHA-256) lưu riêng số sao, kỷ lục và thành tựu theo từng tài khoản.
  - **Web Audio DSP:** Âm thanh SFX đầy đủ + nhạc nền thích ứng theo pha (Chuẩn bị / Giao tranh / Boss) + bảng chỉnh âm lượng trong Cài đặt.

---

## Cài đặt & Chạy dự án

```bash
npm install
npm run dev      # Chạy máy chủ phát triển Vite
npm run lint     # Kiểm tra lint với Oxlint
npm run build    # Kiểm tra TypeScript (tsc -b) & build production
```

## Tài liệu dự án
- `GOAL.md` — Tầm nhìn & mục tiêu học thuật STEM.
- `SPEC.md` — Đặc tả cơ chế Sinh–Toán & kiến trúc hệ thống.
- `PLAN.md` & `TASK.md` — Lộ trình và checklist công việc.
- `AGENTS.MD`, `HANDOFF.MD`, `LESSONS.MD` — Quy ước kỹ thuật và nhật ký bàn giao.
