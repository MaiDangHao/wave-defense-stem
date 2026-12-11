# PLAN — Lộ trình triển khai Wave Defense: Thành Trì Tri Thức 3D

## Phase 1: Nền tảng Engine & Mặt phẳng tọa độ $Oxy$ *(Hoàn thành)*
- Tách bạch Simulation Engine thuần TypeScript (`src/game/`) khỏi giao diện React và tầng 3D.
- Xây dựng `src/game/math.ts` (khoảng cách Euclidean, hình tròn, hình quạt, quỹ đạo đường thẳng/parabol, định dạng công thức live).
- Xây dựng dữ liệu 3 bản đồ chiến trường $Oxy$ (`src/data/map.ts`): *Cửa Ngõ Mạch Máu*, *Ngã Tư Bạch Huyết*, *Đầm Lầy Độc Tố*.

## Phase 2: 3D Bio-Lab Diorama, Đa sắc & Con trỏ chuột riêng *(Hoàn thành)*
- Dựng không gian 3D bằng **Three.js + `@react-three/fiber` + `@react-three/drei` + `@react-three/postprocessing`**.
- Thiết lập 3 nguồn sáng studio, bình tam giác `LatheGeometry`, tinh thể đa sắc 4 góc, 4 góc phần tư $Oxy$ đa màu và hạt năng lượng chảy dọc mạch máu.
- Tích hợp 3 Chủ đề Sân đấu 3D đổi live (`bio_neon`, `obsidian_lab`, `sterile_jade`), chế độ đồ họa **`✦ Cao / ⚡ Mượt`**, bộ đếm FPS và bộ 3 con trỏ chuột game (`public/cursors/`).

## Phase 3: Gameplay Kingdom Rush × Bộ Sprite Chibi *(Hoàn thành)*
- Cắt tách nền bộ sprite Chibi Kingdom Rush & Logo chính thức trong `public/sprites/` (`logo.png`, `fortress.png`, `macrophage.png`, `bcell.png`, `tcell.png`, `bacteria.png`, `virus.png`, `toxin.png`, `boss.png`, `guard_idle/combat.png`, `hero_idle/move/skill.png`, `campaign_map.jpg`).
- Triển khai **Đại Tướng T-Cyto** điều khiển tự do (phím `H` / click trực tiếp), tự chặn đường, hồi máu, hồi sinh 12s và tung chiêu **Sóng Diệt Virus**.
- Triển khai 2 kỹ năng chủ động (`[1]` Bão Kháng Thể AoE, `[2]` Tiếp Viện Bạch Cầu chặn đường), chữ sát thương bay lên 3D, rung camera, và chấm điểm **1★–3★**.

## Phase 4: Portal, Tài khoản, Học thuật STEM & Âm thanh Web Audio *(Hoàn thành)*
- Xây dựng **Landing Page** + **Mode Menu** (chọn 3 bản đồ + 3 chế độ chơi: *Chiến dịch 6 Wave*, *Vô tận Endless*, *Boss Rush*).
- Xây dựng hệ thống **Đăng nhập / Đăng ký / Đăng xuất** (`authStore.ts` + `AuthModal.tsx`, băm mật khẩu SHA-256) và lưu tiến độ sao/kỷ lục/thành tựu riêng theo từng tài khoản (`settingsStore.ts`).
- Xây dựng **Sổ tay Tri Thức** (`CompendiumModal`), **Mini Quiz Sinh–Toán** (+45 ATP), **Menu Cài đặt** (`SettingsModal`), **Hướng dẫn nhanh 3 bước** ở Wave 1 và **Web Audio DSP** (`soundEngine.ts`: SFX + BGM thích ứng theo pha).

## Phase 5: Kiểm chứng chất lượng & Sẵn sàng phát hành *(Hoàn thành)*
- Kiểm tra `npm run lint` (Oxlint — 0 lỗi, 0 cảnh báo) và `npm run build` (`tsc -b && vite build`).
- Tối ưu z-index lớp phủ `<Html>` trong 3D (ẩn sạch khi mở Modal) và kiểm soát `InstancedMesh` 60 FPS.
