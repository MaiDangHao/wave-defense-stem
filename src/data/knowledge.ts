import type { WaveKnowledgeCard } from '../game/types';

export const WAVE_KNOWLEDGE: Record<number, WaveKnowledgeCard> = {
  1: {
    waveNumber: 1,
    title: 'Tuyến phòng thủ bẩm sinh & Hình tròn tọa độ',
    biologyTitle: 'Đại thực bào (Macrophage)',
    biologyInsight:
      'Đại thực bào là tuyến phòng thủ đầu tiên: chúng bao vây, "nuốt" (thực bào) vi khuẩn và làm chậm tốc độ lây lan của ổ nhiễm.',
    mathTitle: 'Bất phương trình hình tròn (x − a)² + (y − b)² ≤ R²',
    mathInsight:
      'Đặt tâm (a, b) gần các góc vuông của mạch máu giúp hình tròn cắt qua đồng thời cả hai đoạn đường, tối đa hóa thời gian mầm bệnh ở trong tầm bắn.',
    tipForNext: 'Wave 2 sẽ xuất hiện Độc tố — hãy chuẩn bị Tế bào B để trung hòa từ xa!',
  },
  2: {
    waveNumber: 2,
    title: 'Kháng thể đặc hiệu & Quỹ đạo hàm số',
    biologyTitle: 'Tế bào B & Opsonin hóa',
    biologyInsight:
      'Tế bào B tiết kháng thể trung hòa độc tố và gắn lên bề mặt mầm bệnh (opsonin hóa), giúp các tế bào miễn dịch khác nhận diện và tiêu diệt mạnh hơn (+25% sát thương).',
    mathTitle: 'Quỹ đạo đường thẳng & Parabol v(u) = k·u(u − L)',
    mathInsight:
      'Khi k = 0, kháng thể bay theo đường thẳng xuyên dọc đoạn đường dài. Khi k ≠ 0, cung parabol uốn cong giúp quét qua khúc cua mà đường thẳng bỏ lỡ.',
    tipForNext: 'Wave 3 có Virus di chuyển nhanh và biết nhân bản — đặt Tế bào T sớm nhé!',
  },
  3: {
    waveNumber: 3,
    title: 'Miễn dịch tế bào & Vùng hình quạt',
    biologyTitle: 'Tế bào T tiêu diệt Virus',
    biologyInsight:
      'Virus xâm nhập và tự nhân bản rất nhanh. Tế bào T gây độc phát hiện và tiêu diệt tế bào nhiễm virus, cắt đứt chu kỳ nhân bản trước khi bùng phát.',
    mathTitle: 'Hình quạt tròn: d ≤ R và |∠v − α| ≤ θ/2',
    mathInsight:
      'Khác với hình tròn 360°, vùng hình quạt tập trung hỏa lực xa hơn theo một góc hướng α cụ thể. Xoay α dọc theo trục đường đi giúp Tế bào T khóa mục tiêu lâu nhất.',
    tipForNext: 'Wave 4 kết hợp cả 3 mầm bệnh — hãy đặt các vùng phủ giao nhau!',
  },
  4: {
    waveNumber: 4,
    title: 'Hiệp đồng miễn dịch & Giao của các miền hình học',
    biologyTitle: 'Phối hợp miễn dịch bẩm sinh + thích ứng',
    biologyInsight:
      'Hệ miễn dịch hiệu quả nhất khi phối hợp: Tế bào B gắn cờ giảm sức chống chịu, Đại thực bào làm chậm, còn Tế bào T kết liễu mục tiêu nguy hiểm.',
    mathTitle: 'Miền giao nhau (Intersection) trên mặt phẳng Oxy',
    mathInsight:
      'Điểm (x, y) nằm trong miền giao của Hình tròn ∩ Hình quạt ∩ Quỹ đạo Parabol là "vùng hỏa lực tập trung" (kill zone) hiệu quả nhất trên bản đồ.',
    tipForNext: 'Wave 5 có mật độ rất cao — hãy nâng cấp các tháp chủ lực lên cấp 2–3.',
  },
  5: {
    waveNumber: 5,
    title: 'Trí nhớ miễn dịch (Immune Memory)',
    biologyTitle: 'Đáp ứng miễn dịch thứ phát',
    biologyInsight:
      'Sau khi từng gặp Vi khuẩn, Virus hay Độc tố ở các đợt trước, cơ thể lưu giữ tế bào nhớ. Khi tái nhiễm, phản ứng miễn dịch diễn ra nhanh và mạnh hơn rõ rệt (tối đa +30% sát thương).',
    mathTitle: 'Tối ưu khoảng cách & nâng cấp tham số',
    mathInsight:
      'Nâng cấp tháp mở rộng bán kính R và góc mở θ làm diện tích vùng phủ tăng theo bình phương bán kính (S = πR² hoặc S = ½R²θ).',
    tipForNext: 'Wave cuối: Siêu mầm bệnh (Boss)! Đảm bảo Tế bào B luôn phủ cờ kháng thể lên Boss.',
  },
  6: {
    waveNumber: 6,
    title: 'Bảo vệ Thành Trì Tri Thức thành công!',
    biologyTitle: 'Hệ miễn dịch toàn diện',
    biologyInsight:
      'Nhờ sự kết hợp giữa Đại thực bào, Tế bào B, Tế bào T và Trí nhớ miễn dịch, cơ thể đã đánh bại Siêu mầm bệnh và giữ vững cân bằng nội môi.',
    mathTitle: 'Làm chủ mặt phẳng tọa độ Oxy',
    mathInsight:
      'Bạn đã vận dụng thành công tọa độ điểm (a, b), khoảng cách Euclidean, hình tròn, hình quạt và quỹ đạo hàm số vào chiến thuật phòng thủ thực tế.',
    tipForNext: 'Thử chơi lại để đạt điểm tối ưu không mất HP Thành Trì nào nhé!',
  },
};
