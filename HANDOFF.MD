# HANDOFF.MD — Nhật ký Bàn giao Wave Defense: Thành Trì Tri Thức 3D

---

## 1. Trạng thái hiện tại (Final Production Snapshot)
- **Ngày cập nhật:** 2026-12-14
- **Link Production (Cloudflare Workers + D1):** https://wave-defense-stem.dangtrung78.workers.dev
- **Kho mã nguồn GitHub:** https://github.com/MaiDangHao/wave-defense-stem (nhánh `main`)
- **Cloudflare D1 Database:** `wave-defense-db` (ID: `c836c8c5-de9d-4138-8fb8-6fd39c5e70eb`, đã chạy đủ `0001_init.sql` và `0002_admin_and_giftcodes.sql`)
- **Kiểm chứng chất lượng:** `npm run lint` (Oxlint — 0 lỗi, 0 cảnh báo trên 41 file) & `npm run build` (`tsc -b && vite build` — pass sạch sẽ).

---

## 2. Thông tin Demo nhanh cho Giáo viên / Ban giám khảo
- **Trải nghiệm ngay:** Mở https://wave-defense-stem.dangtrung78.workers.dev trên PC hoặc Mobile (trên iPhone khuyến nghị bấm *Chia sẻ → Thêm vào Màn hình chính* để mở full 100% không có thanh Safari).
- **Test nhanh Boss Quiz:** Vào Cổng Chế Độ → chọn **Thử Thách Boss Rush** → bấm *Bắt đầu Wave 1* (Boss xuất hiện sau 2 giây và tự bật câu hỏi STEM).
- **Giftcode STEM mặc định:** `STEM2026` (+2★ Công nghệ), `TCYTO` (+1★ Công nghệ) — nhập tại **🎁 Quà & Hồ sơ → Giftcode**.
- **Trang Quản trị (Admin CMS):** Bấm nút **🛡️ Admin** trên Trang chủ hoặc Cổng Chế Độ → nhập mã khóa mặc định `STEMADMIN2026`.

---

## 3. Tóm tắt kiến trúc 3 phân hệ đã bàn giao
1. **Phân hệ Web Portal (`src/portal/LandingPage.tsx`, `AuthModal.tsx`, `CompendiumModal.tsx`):**
   - Landing Page giới thiệu mục tiêu học Sinh–Toán, Banner Thông báo động từ D1, nhạc nền Lo-fi Chill, Đăng ký/Đăng nhập/Đăng xuất (SHA-256) + Guest, Sổ tay Tri Thức + **🧪 Phòng Lab Tương Tác $Oxy$**.
2. **Phân hệ In-game SPA 3D (`src/game/`, `src/scene/`, `src/components/`, `src/portal/ModeMenu.tsx`, `TechTreeModal.tsx`, `ProfileHubModal.tsx`):**
   - 3 bản đồ $Oxy$ × 3 chế độ chơi × 3 Skin 3D; bộ sprite Chibi (Hero T-Cyto đỏ Ruby), animation 3D squash-and-stretch/giật bắn/trúng đòn; Cây Công Nghệ bằng Sao; Trinh sát Wave; Sửa Thành Trì; Boss Quiz; Quiz 20 câu + sinh bài toán $Oxy$ động; Báo cáo sát thương chi tiết; Hồ sơ + Nhiệm vụ ngày + Lịch sử 15 trận; Bảng Xếp Hạng Online & Phòng 6 ký tự; Cổng ép Mobile Fullscreen & Xoay ngang (`PortraitLockOverlay.tsx`).
3. **Phân hệ Admin CMS (`src/portal/AdminDashboardModal.tsx`, `worker/index.ts`):**
   - Thống kê D1 trực tiếp, quản lý/xóa điểm BXH, đóng phòng Online, phát/tắt Banner Thông báo toàn hệ thống và tạo mã Giftcode mới.
