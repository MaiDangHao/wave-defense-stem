# HANDOFF.MD — Nhật ký Bàn giao Wave Defense: Thành Trì Tri Thức 3D

---

## 1. Trạng thái hiện tại (Current Snapshot)
- **Ngày cập nhật:** 2026-12-10
- **Phiên bản:** Hoàn thiện đầy đủ **M1–M4** — 3D Bio-Lab Diorama phong cách **Kingdom Rush × STEM (Hệ Miễn Dịch & Toán $Oxy$)**.
- **Kiểm chứng:** `npm run lint` (Oxlint — 0 lỗi, 0 cảnh báo) & `npm run build` (`tsc -b && vite build` — pass sạch sẽ).

---

## 2. Những hạng mục đã hoàn thành
1. **Bộ hình ảnh Chibi Kingdom Rush & Con trỏ chuột riêng:**
   - `public/sprites/`: `logo.png`, `campaign_map.jpg`, `fortress.png`, `bacteria.png`, `virus.png`, `toxin.png`, `boss.png`, `macrophage.png`, `bcell.png`, `tcell.png`, `guard_idle.png`, `guard_combat.png`, `hero_idle.png`, `hero_move.png`, `hero_skill.png`.
   - `public/cursors/`: `cursor-default.svg`, `cursor-pointer.svg`, `cursor-target.svg`.
2. **Đồ họa 3D đa sắc & Game Feel:**
   - 3 bản đồ chiến trường $Oxy$ (*Cửa Ngõ Mạch Máu*, *Ngã Tư Bạch Huyết*, *Đầm Lầy Độc Tố*) + 3 Sân đấu 3D đổi live + 4 góc phần tư $Oxy$ đa sắc + hạt năng lượng chảy dọc mạch máu.
   - Chữ sát thương bay lên 3D (`floatingTexts`), rung camera khi nổ chiêu, ẩn sạch nhãn `<Html>` khi mở Modal.
3. **Gameplay chuẩn Kingdom Rush:**
   - Hero **Đại Tướng T-Cyto** điều khiển tự do (`H` / click), 2 kỹ năng chủ động (`[1]` Bão Kháng Thể, `[2]` Tiếp Viện Bạch Cầu chặn đường), chấm điểm **1★–3★**, Trí nhớ miễn dịch 3 cấp, hướng dẫn nhanh 3 bước ở Wave 1.
4. **Portal, Tài khoản, Học thuật & Âm thanh:**
   - `LandingPage`, `ModeMenu` (chọn bản đồ, 3 chế độ, thành tựu), `AuthModal` + `authStore` (Đăng nhập/Đăng ký/Đăng xuất SHA-256), lưu tiến độ riêng theo tài khoản (`settingsStore`), `CompendiumModal`, `QuizModal`, `SettingsModal`, `soundEngine.ts` (Web Audio SFX + BGM thích ứng).
