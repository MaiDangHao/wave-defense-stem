import type { EnemyDefinition, EnemyType } from '../game/types';

export const ENEMY_DEFINITIONS: Record<EnemyType, EnemyDefinition> = {
  bacteria: {
    type: 'bacteria',
    name: 'Vi khuẩn',
    biologySummary: 'Sinh vật đơn bào đi theo cụm, dễ bị Đại thực bào bao vây thực bào.',
    counteredBy: 'macrophage',
    maxHp: 95,
    speed: 1.55,
    rewardAtp: 16,
    fortressDamage: 1,
    radius: 0.34,
    color: '#ef4444',
    accentColor: '#fca5a5',
  },
  virus: {
    type: 'virus',
    name: 'Virus',
    biologySummary: 'Di chuyển nhanh, tự nhân bản sau vài giây nếu không bị Tế bào T chặn kịp.',
    counteredBy: 'tcell',
    maxHp: 78,
    speed: 2.35,
    rewardAtp: 20,
    fortressDamage: 2,
    radius: 0.3,
    color: '#a855f7',
    accentColor: '#e9d5ff',
  },
  toxin: {
    type: 'toxin',
    name: 'Độc tố',
    biologySummary: 'Phát hào quang làm giảm tốc bắn tháp lân cận; cần Tế bào B phóng kháng thể trung hòa.',
    counteredBy: 'bcell',
    maxHp: 115,
    speed: 1.45,
    rewardAtp: 22,
    fortressDamage: 2,
    radius: 0.36,
    color: '#10b981',
    accentColor: '#6ee7b7',
  },
  boss: {
    type: 'boss',
    name: 'Siêu mầm bệnh',
    biologySummary: 'Biến thể kháng thuốc máu rất cao, định kỳ phát tán Virus con và Độc tố.',
    counteredBy: 'bcell',
    maxHp: 1450,
    speed: 0.95,
    rewardAtp: 150,
    fortressDamage: 8,
    radius: 0.58,
    color: '#f43f5e',
    accentColor: '#fda4af',
  },
};

export const MEMORY_THRESHOLDS: [number, number, number] = [5, 12, 22];

export function computeMemoryTier(kills: number): 0 | 1 | 2 | 3 {
  if (kills >= MEMORY_THRESHOLDS[2]) return 3;
  if (kills >= MEMORY_THRESHOLDS[1]) return 2;
  if (kills >= MEMORY_THRESHOLDS[0]) return 1;
  return 0;
}

export function getMemoryDamageBonus(tier: 0 | 1 | 2 | 3): number {
  if (tier === 1) return 0.1;
  if (tier === 2) return 0.2;
  if (tier === 3) return 0.3;
  return 0;
}

export function getMemoryFireRateBonus(tier: 0 | 1 | 2 | 3): number {
  if (tier === 2) return 0.1;
  if (tier === 3) return 0.15;
  return 0;
}
