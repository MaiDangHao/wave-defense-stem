# TASK — Danh sách công việc Wave Defense: Thành Trì Tri Thức 3D

> Trạng thái: `[ ]` Chưa làm · `[/]` Đang làm · `[x]` Hoàn thành

---

## Phase 1: Lõi Engine & Toán học $Oxy$
- [x] Định nghĩa `GameState`, `Tower`, `Enemy`, `HeroState`, `AllyBlocker`, `ShockwaveEffect`, `SoundEvent` (`src/game/types.ts`)
- [x] Xây dựng module hình học & tọa độ $Oxy$ (`src/game/math.ts`): hình tròn, hình quạt, parabol, khoảng cách $d$, định dạng công thức thật
- [x] Xây dựng 3 bản đồ chiến trường $Oxy$ (`src/data/map.ts`): *Cửa Ngõ Mạch Máu*, *Ngã Tư Bạch Huyết*, *Đầm Lầy Độc Tố*
- [x] Xây dựng dữ liệu 3 tháp miễn dịch Lv1–Lv3 (`src/data/towers.ts`), 3 mầm bệnh + Boss (`src/data/enemies.ts`), 6 Wave + Endless + Boss Rush (`src/data/waves.ts`, `src/game/engine.ts`)

## Phase 2: 3D Bio-Lab Diorama, Sprite Chibi & Con trỏ chuột
- [x] Cài đặt Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, Zustand
- [x] Dựng `BioLabArena3D.tsx` & `Scene3D.tsx`: ánh xạ $Oxy \leftrightarrow 3D$, 3 đèn studio, 4 góc phần tư $Oxy$ đa sắc, hạt năng lượng chảy dọc mạch máu, 3 Sân đấu 3D đổi live (`arenaSkins.ts`)
- [x] Cắt tách nền toàn bộ sprite Chibi Kingdom Rush & Logo game trong `public/sprites/` + cache Texture (`spriteTextures.ts`)
- [x] Thiết kế 3 con trỏ chuột game (`public/cursors/cursor-default.svg`, `cursor-pointer.svg`, `cursor-target.svg`)
- [x] Fix lớp `<Html>` 3D không đè lên Modal (`zIndexRange={[10, 0]}` + `hideHtmlOverlays`)

## Phase 3: Gameplay phong cách Kingdom Rush
- [x] Triển khai 2 kỹ năng chủ động có hồi chiêu (`[1]` Bão Kháng Thể AoE, `[2]` Tiếp Viện Bạch Cầu chặn đường)
- [x] Triển khai Tướng Anh Hùng **Đại Tướng T-Cyto** điều khiển tự do (`H` / click), 3 pose (`idle/move/skill`), chặn đường, tự hồi máu, hồi sinh 12s & chiêu **Sóng Diệt Virus**
- [x] Hiển thị chữ sát thương bay lên 3D (`floatingTexts`), hiệu ứng rung camera khi nổ chiêu và chấm điểm **1★–3★** sau trận

## Phase 4: Portal, Tài khoản, Học thuật & Âm thanh
- [x] Xây dựng `LandingPage.tsx`, `ModeMenu.tsx` (bản đồ chiến dịch, chọn 3 bản đồ, 3 chế độ chơi, thành tựu)
- [x] Xây dựng Đăng nhập / Đăng ký / Đăng xuất (`authStore.ts`, `AuthModal.tsx`) + lưu tiến độ sao/kỷ lục/thành tựu riêng từng tài khoản (`settingsStore.ts`)
- [x] Xây dựng Sổ tay Tri Thức (`CompendiumModal.tsx`), Mini Quiz Sinh–Toán 12 câu (`QuizModal.tsx`, `quiz.ts`), Menu Cài đặt (`SettingsModal.tsx`), Hướng dẫn nhanh 3 bước ở Wave 1
- [x] Xây dựng bộ tổng hợp Âm thanh Web Audio DSP (`soundEngine.ts`): SFX chiến đấu + Nhạc nền thích ứng theo pha + Mixer 3 kênh

## Phase 5: Kiểm chứng & Tài liệu
- [x] Đồng bộ toàn bộ tài liệu `GOAL.md`, `SPEC.md`, `PLAN.md`, `TASK.md`, `README.md`, `HANDOFF.MD`, `LESSONS.MD`, `AGENTS.MD`
- [x] Chạy `npm run lint` (0 lỗi, 0 cảnh báo) & `npm run build` pass sạch sẽ
