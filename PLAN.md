# PLAN — Lộ trình triển khai Wave Defense: Thành Trì Tri Thức 3D

## Phase 1: Nền tảng Engine & Mặt phẳng tọa độ $Oxy$ *(Hoàn thành)*
- Tách bạch Simulation Engine thuần TypeScript (`src/game/`) khỏi giao diện React và tầng 3D.
- Xây dựng `src/game/math.ts` (khoảng cách Euclidean, hình tròn, hình quạt, quỹ đạo đường thẳng/parabol, định dạng công thức live).
- Xây dựng dữ liệu 3 bản đồ chiến trường $Oxy$ có độ khó & đặc sản riêng (`src/data/map.ts`): *Cửa Ngõ Mạch Máu* (Dễ), *Ngã Tư Bạch Huyết* (Trung bình, thêm Virus), *Đầm Lầy Độc Tố* (Khó, thêm Độc tố).

## Phase 2: 3D Bio-Lab Diorama, Sprite Chibi & Animation Chiến đấu *(Hoàn thành)*
- Dựng không gian 3D bằng **Three.js + `@react-three/fiber` + `@react-three/drei` + `@react-three/postprocessing`**.
- Thiết kế sàn đấu procedural (`arenaFloorTexture.ts`), viền LED, 4 trụ năng lượng góc, bệ đặt tháp chiến thuật, 3 Chủ đề Sân đấu 3D đổi live (`arenaSkins.ts`), chế độ đồ họa **`✦ Cao / ⚡ Mượt`** và bộ 3 con trỏ chuột game (`public/cursors/`).
- Cắt tách nền toàn bộ bộ sprite Chibi Kingdom Rush (`public/sprites/`), nâng cấp Hero **Đại Tướng T-Cyto** tông đỏ Ruby nổi bật, bổ sung animation 3D 60 FPS (mầm bệnh nhún nhảy squash-and-stretch, nảy phồng khi trúng đòn, tháp thở & giật bắn, Boss hào quang đỏ).

## Phase 3: Gameplay Kingdom Rush, Cây Công Nghệ & Boss Quiz *(Hoàn thành)*
- Triển khai **Đại Tướng T-Cyto** (`H`), 2 kỹ năng chủ động (`[1]` Bão Kháng Thể, `[2]` Tiếp Viện Bạch Cầu), chữ sát thương 3D, rung camera và chấm điểm **1★–3★**.
- Triển khai **Cây Công Nghệ Miễn Dịch bằng Sao** (`techTree.ts`, `TechTreeModal.tsx` — 5 nhánh nâng cấp vĩnh viễn + hoàn lại Sao miễn phí), **Trinh sát Wave**, **Sửa Thành Trì (+3 HP)** và **Báo cáo đóng góp sát thương (%)** cuối trận.
- Triển khai **⚠ Thử Thách Boss STEM (Boss Quiz)**: mỗi lần Boss xuất hiện tự động tạm dừng bật câu hỏi — trả lời đúng tiêu diệt Boss ngay, trả lời sai/bỏ qua Boss đột biến +35% HP, hồi đầy máu & +20% tốc độ.

## Phase 4: Học thuật STEM Đa dạng & Âm thanh Web Audio *(Hoàn thành)*
- Mở rộng `src/data/quiz.ts` lên **20 câu Sinh–Toán chuyên sâu + Bộ sinh bài toán tọa độ $Oxy$ động vô hạn**, hỗ trợ lọc môn (`Tổng hợp / Sinh học / Toán Oxy`), 3 mức độ khó và thưởng +45/+55/+65 ATP.
- Bổ sung **🧪 Phòng Lab Tương Tác $Oxy$** và bảng so sánh Miễn dịch Bẩm sinh vs Thích ứng trong `CompendiumModal.tsx`.
- Xây dựng `soundEngine.ts` (Web Audio API DSP): SFX chiến đấu đầy đủ + **nhạc nền Lo-fi Chill** cho Trang chủ/Menu + nhạc chiến đấu thích ứng (`prep`/`wave`/`boss`).

## Phase 5: Hệ thống Online Cloudflare Workers + D1 & 3 Phân hệ Web Game *(Hoàn thành)*
- Thiết lập backend Serverless (`worker/index.ts`, `wrangler.jsonc`) + cơ sở dữ liệu **Cloudflare D1** (`migrations/0001_init.sql`, `migrations/0002_admin_and_giftcodes.sql`).
- Hoàn thiện **Bảng Xếp Hạng Online**, **Phòng Thi Điểm 6 ký tự** (tự động làm mới 3s), **Trung tâm Chỉ Huy** (`ProfileHubModal.tsx`: Hồ sơ, Avatar, Nhiệm vụ Hàng ngày, Lịch sử 15 trận, Giftcode STEM).
- Hoàn thiện **Trang Quản trị Admin CMS** (`AdminDashboardModal.tsx`): thống kê D1, quản lý BXH & Phòng Online, phát Banner Thông báo lên Trang chủ và tạo mã Giftcode lớp học.

## Phase 6: Game-Studio UI Overhaul & Mobile Force Fullscreen/Landscape *(Hoàn thành)*
- Nâng cấp toàn diện giao diện chuẩn game (`Chakra Petch` + `Be Vietnam Pro`, nút bấm 3D bevel lún vật lý, ánh sáng quét CTA, Banner thông báo Wave bay ngang, Vignette đỏ khi HP thấp).
- Bổ sung PWA `manifest.json` (`"display": "fullscreen"`, `"orientation": "landscape"`), helper `fullscreenLandscape.ts` và **`PortraitLockOverlay.tsx`** ép xoay ngang + cổng 1 chạm mở Toàn màn hình ngay khi truy cập trên Mobile.

## Phase 7: Kiểm chứng & Deploy Production *(Hoàn thành)*
- `npm run lint` (Oxlint — 0 lỗi, 0 cảnh báo trên 41 file) và `npm run build` (`tsc -b && vite build`) pass sạch sẽ.
- Chạy migration D1 remote và deploy thành công lên **https://wave-defense-stem.dangtrung78.workers.dev**, đồng bộ mã nguồn lên GitHub `MaiDangHao/wave-defense-stem`.
