import type { WaveDefinition } from '../game/types';

export const WAVES: WaveDefinition[] = [
  {
    waveNumber: 1,
    title: 'Xâm nhập đầu tiên',
    subtitle: 'Vi khuẩn tiến vào mạch máu — thử đặt Đại thực bào tại góc cua tọa độ Oxy',
    clearBonusAtp: 65,
    groups: [
      { enemyType: 'bacteria', count: 8, interval: 1.15, startDelay: 0.4 },
    ],
  },
  {
    waveNumber: 2,
    title: 'Làn sóng Độc tố',
    subtitle: 'Độc tố xuất hiện làm chậm tháp lân cận — dùng Tế bào B bắn kháng thể theo quỹ đạo hàm số',
    clearBonusAtp: 80,
    groups: [
      { enemyType: 'bacteria', count: 6, interval: 1.0, startDelay: 0.3 },
      { enemyType: 'toxin', count: 5, interval: 1.5, startDelay: 2.2 },
    ],
  },
  {
    waveNumber: 3,
    title: 'Báo động Virus',
    subtitle: 'Virus tốc độ cao và biết tự nhân bản — xoay vùng hình quạt của Tế bào T để chặn đứng',
    clearBonusAtp: 95,
    groups: [
      { enemyType: 'virus', count: 7, interval: 1.1, startDelay: 0.4 },
      { enemyType: 'bacteria', count: 6, interval: 1.0, startDelay: 4.5 },
    ],
  },
  {
    waveNumber: 4,
    title: 'Phối hợp đa mầm bệnh',
    subtitle: 'Cả 3 loại mầm bệnh tấn công xen kẽ — tận dụng giao điểm hình tròn, quỹ đạo và hình quạt',
    clearBonusAtp: 115,
    groups: [
      { enemyType: 'bacteria', count: 8, interval: 0.85, startDelay: 0.3 },
      { enemyType: 'toxin', count: 6, interval: 1.35, startDelay: 2.0 },
      { enemyType: 'virus', count: 7, interval: 1.0, startDelay: 5.0 },
    ],
  },
  {
    waveNumber: 5,
    title: 'Bùng phát diện rộng',
    subtitle: 'Mật độ cao kiểm chứng sức mạnh Trí nhớ miễn dịch đã tích lũy',
    clearBonusAtp: 140,
    groups: [
      { enemyType: 'virus', count: 10, interval: 0.8, startDelay: 0.3 },
      { enemyType: 'toxin', count: 8, interval: 1.15, startDelay: 2.5 },
      { enemyType: 'bacteria', count: 12, interval: 0.7, startDelay: 4.0 },
    ],
  },
  {
    waveNumber: 6,
    title: 'Siêu mầm bệnh (Boss)',
    subtitle: 'Phối hợp gắn cờ kháng thể từ Tế bào B + dồn sát thương từ Đại thực bào và Tế bào T',
    clearBonusAtp: 200,
    groups: [
      { enemyType: 'bacteria', count: 8, interval: 0.8, startDelay: 0.3 },
      { enemyType: 'boss', count: 1, interval: 1, startDelay: 3.0 },
      { enemyType: 'toxin', count: 6, interval: 1.4, startDelay: 4.5 },
      { enemyType: 'virus', count: 8, interval: 0.95, startDelay: 7.5 },
    ],
  },
];
