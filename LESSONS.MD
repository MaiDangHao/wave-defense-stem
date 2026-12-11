# LESSONS.MD — Sổ tay Kinh nghiệm & Bẫy Kỹ thuật

---

## 1. Quy tắc kiến trúc & 3D WebGL (Pre-emptive Rules)

### [3D / Oxy Mapping] Ánh xạ chuẩn Hệ tọa độ Toán học $Oxy$ sang Three.js
- **Quy tắc:** Toàn bộ Simulation Engine dùng $(x, y)$ với $x \in [-10, 10]$, $y \in [-6, 6]$, trục $+Oy$ hướng lên trên.
- Trong không gian 3D Three.js (`Y` là trục thẳng đứng lên trời), ánh xạ sang mặt phẳng sân đấu `y3d = 0` luôn dùng công thức duy nhất:
  - `worldTo3D(x, y, elev = 0) => [x, elev, -y]`
  - `threeToWorld(x3d, z3d) => { x: x3d, y: -z3d }`
- Nhờ đảo dấu `z3d = -y`, hướng $+Oy$ trên mặt bàn 3D luôn hướng lên phía trên màn hình, khớp 100% với góc hướng $\alpha$ và công thức tọa độ hiển thị ở Chế độ Học thuật.

### [3D / Performance] Giữ ổn định 60 FPS trên trình duyệt
- Không gọi `setState` React trong `useFrame`. Đọc trực tiếp `gameStateRef.current` trong `useFrame` để cập nhật transform 3D mượt mà.
- Dùng `InstancedMesh` tái sử dụng cho hạt va chạm / tàn lửa; giữ đúng 3 nguồn sáng studio (`HemisphereLight` + `DirectionalLight` shadow 1024×1024 + `Rim Light`) và tắt `EffectComposer/Bloom` ở chế độ đồ họa **Mượt (`smooth`)**.
- Khóa góc `PerspectiveCamera` cố định (~55°) để Raycasting đặt tháp trên mặt phẳng $Oxy$ chính xác tuyệt đối.

### [UI / UX] Lớp phủ HUD không chặn chuột vào 3D
- Container bọc HUD trên bàn cờ 3D dùng `pointer-events-none`, chỉ bật `pointer-events-auto` cho các nút/panel tương tác.
- Hạn chế `backdrop-filter: blur` chồng nhiều lớp trên WebGL 60 FPS; dùng nền tối bán trong suốt có viền sắc nét, chỉ bật blur nhẹ khi mở Modal.
