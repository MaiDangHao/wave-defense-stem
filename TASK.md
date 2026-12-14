# TASK — Danh sách công việc Wave Defense: Thành Trì Tri Thức 3D

> Trạng thái: `[ ]` Chưa làm · `[/]` Đang làm · `[x]` Hoàn thành

---

## Phase 1: Lõi Engine & Toán học $Oxy$
- [x] Định nghĩa `GameState`, `Tower`, `Enemy`, `HeroState`, `AllyBlocker`, `ShockwaveEffect`, `DamageBySource`, `SoundEvent` (`src/game/types.ts`)
- [x] Xây dựng module hình học & tọa độ $Oxy$ (`src/game/math.ts`): hình tròn, hình quạt, parabol, khoảng cách $d$, định dạng công thức thật
- [x] Xây dựng 3 bản đồ chiến trường $Oxy$ có độ khó & đặc sản riêng (`src/data/map.ts`): *Cửa Ngõ Mạch Máu*, *Ngã Tư Bạch Huyết*, *Đầm Lầy Độc Tố*
- [x] Xây dựng dữ liệu 3 tháp miễn dịch Lv1–Lv3 (`src/data/towers.ts`), 3 mầm bệnh + Boss (`src/data/enemies.ts`), 6 Wave + Endless + Boss Rush (`src/data/waves.ts`, `src/game/engine.ts`)

## Phase 2: 3D Bio-Lab Diorama, Sprite Chibi & Animation 3D
- [x] Dựng `BioLabArena3D.tsx`, `arenaFloorTexture.ts` & `Scene3D.tsx`: ánh xạ $Oxy \leftrightarrow 3D$, 3 Sân đấu 3D đổi live (`arenaSkins.ts`), 4 góc phần tư $Oxy$ đa sắc, trụ năng lượng & bệ đặt tháp
- [x] Cắt tách nền toàn bộ sprite Chibi Kingdom Rush (gồm Hero T-Cyto đỏ Ruby & Logo game) trong `public/sprites/` + cache Texture (`spriteTextures.ts`)
- [x] Thiết kế 3 con trỏ chuột game (`public/cursors/`) & fix lớp `<Html>` 3D không đè lên Modal (`zIndexRange={[10, 0]}` + `hideHtmlOverlays`)
- [x] Nâng cấp animation chiến đấu 3D 60 FPS: mầm bệnh nhún nhảy squash-and-stretch, nảy phồng khi trúng đòn, tháp thở & giật bắn, Hero chạy/tung chiêu, vòng hào quang đỏ của Boss

## Phase 3: Gameplay Kingdom Rush, Tech Tree & Boss Quiz
- [x] Triển khai 2 kỹ năng chủ động (`[1]` Bão Kháng Thể AoE, `[2]` Tiếp Viện Bạch Cầu) & Hero **Đại Tướng T-Cyto** (`H`)
- [x] Triển khai **Cây Công Nghệ Miễn Dịch bằng Sao** (`src/data/techTree.ts`, `src/portal/TechTreeModal.tsx` — 5 nhánh × 2 cấp, hoàn Sao miễn phí)
- [x] Triển khai **Trinh sát Wave** & **🔧 Sửa Thành Trì (+3 HP)** trong `SidebarPanel.tsx`
- [x] Triển khai **📊 Báo cáo đóng góp sát thương (%)** từng đơn vị cuối trận trong `GameModals.tsx`
- [x] Triển khai **⚠ Boss Quiz** mỗi khi Boss xuất hiện: trả lời đúng hạ Boss ngay, sai/bỏ qua Boss đột biến +35% HP, hồi đầy máu & +20% tốc độ

## Phase 4: Học thuật STEM Đa dạng & Âm thanh Web Audio
- [x] Mở rộng `src/data/quiz.ts` thành **20 câu Sinh–Toán + Bộ sinh Bài toán $Oxy$ động vô hạn**, chọn lọc môn & 3 mức độ khó (`QuizModal.tsx`)
- [x] Bổ sung **🧪 Phòng Lab Tương Tác $Oxy$** & bảng so sánh Miễn dịch Bẩm sinh/Thích ứng trong `CompendiumModal.tsx`
- [x] Xây dựng `soundEngine.ts`: SFX chiến đấu + **nhạc nền Lo-fi Chill** trang chủ/menu + nhạc chiến đấu thích ứng (`prep`/`wave`/`boss`) + nút bật/tắt trên Trang chủ & TopBar

## Phase 5: Hệ thống Online (Cloudflare Workers + D1) & 3 Phân hệ Web Game
- [x] Xây dựng Cloudflare Worker (`worker/index.ts`, `wrangler.jsonc`) & D1 migrations (`0001_init.sql`, `0002_admin_and_giftcodes.sql`)
- [x] Triển khai **Bảng Xếp Hạng Online** (`LeaderboardModal.tsx`) & **Phòng Thi Điểm 6 ký tự** (`OnlineRoomModal.tsx`, tự động làm mới 3s)
- [x] Triển khai **Trung tâm Chỉ Huy** (`ProfileHubModal.tsx`): Hồ sơ & Avatar Chibi, Đổi tên, Nhiệm vụ Hàng ngày (+★), Lịch sử 15 trận, Đổi mã Giftcode STEM (`STEM2026`, `TCYTO`)
- [x] Triển khai **Trang Quản trị Admin CMS** (`AdminDashboardModal.tsx`): xác thực Admin Key, thống kê D1, quản lý BXH & Phòng Online, phát Banner Thông báo lên Trang chủ, tạo Giftcode mới

## Phase 6: Game-Studio UI & Mobile Fullscreen Landscape
- [x] Nâng cấp UI chuẩn game: font `Chakra Petch` + `Be Vietnam Pro`, nút bấm 3D bevel lún vật lý, Banner Wave bay ngang, Vignette đỏ khi HP ≤ 6
- [x] Triển khai PWA `public/manifest.json` (`fullscreen` + `landscape`), `src/utils/fullscreenLandscape.ts` và `PortraitLockOverlay.tsx` ép xoay ngang + cổng 1 chạm mở Fullscreen ngay khi truy cập trên Mobile

## Phase 7: Kiểm chứng, Deploy & Tài liệu
- [x] Chạy `npm run lint` (0 lỗi, 0 cảnh báo trên 41 file) & `npm run build` (`tsc -b && vite build`) pass sạch sẽ
- [x] Chạy migration D1 remote & deploy production lên **https://wave-defense-stem.dangtrung78.workers.dev**
- [x] Đồng bộ toàn bộ tài liệu `README.md`, `GOAL.md`, `PLAN.md`, `TASK.md`, `HANDOFF.MD` & đẩy mã nguồn lên GitHub
