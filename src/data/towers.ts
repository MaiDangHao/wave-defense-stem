import type { EnemyType, TowerDefinition, TowerLevelStats, TowerType } from '../game/types';

export const TOWER_DEFINITIONS: Record<TowerType, TowerDefinition> = {
  macrophage: {
    type: 'macrophage',
    name: 'Đại thực bào',
    shortName: 'Đại thực bào',
    biologyRole: 'Thực bào tầm gần, giữ chân và làm chậm vi khuẩn',
    mathMechanism: 'Vùng hình tròn (x−a)² + (y−b)² ≤ R²',
    strongAgainst: 'bacteria',
    color: '#22c55e',
    accentColor: '#86efac',
    levels: [
      {
        cost: 70,
        damage: 24,
        fireRate: 1.05,
        range: 2.6,
        slowFactor: 0.22,
      },
      {
        cost: 85,
        damage: 38,
        fireRate: 1.25,
        range: 3.1,
        slowFactor: 0.28,
      },
      {
        cost: 120,
        damage: 58,
        fireRate: 1.45,
        range: 3.6,
        slowFactor: 0.35,
      },
    ],
  },
  bcell: {
    type: 'bcell',
    name: 'Tế bào B',
    shortName: 'Tế bào B',
    biologyRole: 'Phóng kháng thể trung hòa độc tố & gắn cờ tăng 25% sát thương',
    mathMechanism: 'Quỹ đạo hàm số (thẳng / parabol theo α, k)',
    strongAgainst: 'toxin',
    color: '#38bdf8',
    accentColor: '#bae6fd',
    levels: [
      {
        cost: 90,
        damage: 22,
        fireRate: 0.85,
        range: 5.5,
        pierce: 3,
      },
      {
        cost: 100,
        damage: 34,
        fireRate: 1.0,
        range: 6.5,
        pierce: 4,
      },
      {
        cost: 135,
        damage: 50,
        fireRate: 1.15,
        range: 7.5,
        pierce: 6,
      },
    ],
  },
  tcell: {
    type: 'tcell',
    name: 'Tế bào T',
    shortName: 'Tế bào T',
    biologyRole: 'Truy kích chuẩn xác virus & ngắt quá trình nhân bản',
    mathMechanism: 'Hình quạt (bán kính R, hướng α, góc mở θ)',
    strongAgainst: 'virus',
    color: '#f59e0b',
    accentColor: '#fde68a',
    levels: [
      {
        cost: 100,
        damage: 30,
        fireRate: 1.35,
        range: 4.2,
        sectorAngleDeg: 68,
      },
      {
        cost: 115,
        damage: 46,
        fireRate: 1.55,
        range: 4.8,
        sectorAngleDeg: 82,
      },
      {
        cost: 150,
        damage: 68,
        fireRate: 1.8,
        range: 5.4,
        sectorAngleDeg: 96,
      },
    ],
  },
};

export const TOWER_ORDER: TowerType[] = ['macrophage', 'bcell', 'tcell'];

export function getTowerStats(type: TowerType, level: 1 | 2 | 3): TowerLevelStats {
  return TOWER_DEFINITIONS[type].levels[level - 1];
}

export function getCounterMultiplier(towerType: TowerType, enemyType: EnemyType): number {
  if (towerType === 'macrophage' && enemyType === 'bacteria') return 1.6;
  if (towerType === 'bcell' && enemyType === 'toxin') return 1.75;
  if (towerType === 'tcell' && enemyType === 'virus') return 1.8;
  if (enemyType === 'boss') return 1.0;
  return 0.9;
}
