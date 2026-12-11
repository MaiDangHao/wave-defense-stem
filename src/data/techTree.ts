export type TechNodeId =
  | 'atp_reserve'
  | 'oxy_precision'
  | 'antibody_boost'
  | 'hero_command'
  | 'fortress_shield';

export type TechLevels = Record<TechNodeId, number>;

export interface TechNodeDefinition {
  id: TechNodeId;
  name: string;
  subject: 'Sinh học' | 'Toán Oxy' | 'Sinh + Toán';
  icon: string;
  maxLevel: 2;
  costPerLevel: [number, number];
  summary: string;
  tierDescriptions: [string, string];
  stemFact: string;
}

export interface TechBonuses {
  bonusStartAtp: number;
  rangeMultiplier: number;
  counterDamageBonus: number;
  opsonizeExtraSec: number;
  heroBonusHp: number;
  heroSkillCdReduction: number;
  fortressBonusHp: number;
  repairCost: number;
}

export const DEFAULT_TECH_LEVELS: TechLevels = {
  atp_reserve: 0,
  oxy_precision: 0,
  antibody_boost: 0,
  hero_command: 0,
  fortress_shield: 0,
};

export const TECH_TREE_NODES: TechNodeDefinition[] = [
  {
    id: 'atp_reserve',
    name: 'Dự Trữ Ti Thể ATP',
    subject: 'Sinh học',
    icon: '⚡',
    maxLevel: 2,
    costPerLevel: [1, 2],
    summary: 'Tăng năng lượng ATP khởi đầu mỗi trận để xây đội hình sớm hơn.',
    tierDescriptions: ['+40 ATP khởi đầu trận', '+80 ATP khởi đầu trận'],
    stemFact: 'Ti thể là "nhà máy năng lượng" thực hiện hô hấp tế bào tạo ATP.',
  },
  {
    id: 'oxy_precision',
    name: 'Hiệu Chuẩn Bán Kính Oxy',
    subject: 'Toán Oxy',
    icon: '📐',
    maxLevel: 2,
    costPerLevel: [1, 2],
    summary: 'Mở rộng bán kính R (hình tròn, hình quạt) và chiều dài quỹ đạo Parabol.',
    tierDescriptions: ['+10% tầm phủ hình học toàn tháp', '+20% tầm phủ hình học toàn tháp'],
    stemFact: 'Khi R tăng 20%, diện tích miền hình tròn S = πR² tăng tới 44%!',
  },
  {
    id: 'antibody_boost',
    name: 'Kháng Thể Cường Hóa',
    subject: 'Sinh học',
    icon: '🧬',
    maxLevel: 2,
    costPerLevel: [1, 2],
    summary: 'Tăng sát thương khi đánh đúng khắc chế và kéo dài hiệu ứng Opsonin hóa.',
    tierDescriptions: [
      '+12% sát thương khắc chế · +1.2s gắn cờ',
      '+25% sát thương khắc chế · +2.4s gắn cờ',
    ],
    stemFact: 'Ái lực kháng thể cao hơn giúp khóa chặt kháng nguyên và gọi thực bào nhanh hơn.',
  },
  {
    id: 'hero_command',
    name: 'Chỉ Huy Đại Tướng T-Cyto',
    subject: 'Sinh + Toán',
    icon: '🛡️',
    maxLevel: 2,
    costPerLevel: [1, 2],
    summary: 'Tăng máu tối đa và giảm hồi chiêu Sóng Diệt Virus của Hero T-Cyto.',
    tierDescriptions: [
      '+140 HP Hero · −1.5s hồi chiêu',
      '+280 HP Hero · −3.0s hồi chiêu',
    ],
    stemFact: 'Tế bào T CD8+ kích hoạt nhanh nhờ tín hiệu Cytokine từ Tế bào T hỗ trợ.',
  },
  {
    id: 'fortress_shield',
    name: 'Màng Thành Trì Bền Vững',
    subject: 'Sinh + Toán',
    icon: '🏰',
    maxLevel: 2,
    costPerLevel: [1, 2],
    summary: 'Tăng HP tối đa Thành Trì và giảm chi phí ATP khi Sửa Thành trong trận.',
    tierDescriptions: [
      '+4 HP Thành Trì · Sửa Thành chỉ 45 ATP',
      '+8 HP Thành Trì · Sửa Thành chỉ 35 ATP',
    ],
    stemFact: 'Màng tế bào kép phospholipid cùng hàng rào biểu mô bảo vệ cơ quan nội tạng.',
  },
];

export function computeTechBonuses(levels: Partial<TechLevels> | undefined): TechBonuses {
  const atpLv = levels?.atp_reserve ?? 0;
  const oxyLv = levels?.oxy_precision ?? 0;
  const abLv = levels?.antibody_boost ?? 0;
  const heroLv = levels?.hero_command ?? 0;
  const fortLv = levels?.fortress_shield ?? 0;

  return {
    bonusStartAtp: atpLv === 2 ? 80 : atpLv === 1 ? 40 : 0,
    rangeMultiplier: oxyLv === 2 ? 1.2 : oxyLv === 1 ? 1.1 : 1.0,
    counterDamageBonus: abLv === 2 ? 0.25 : abLv === 1 ? 0.12 : 0,
    opsonizeExtraSec: abLv === 2 ? 2.4 : abLv === 1 ? 1.2 : 0,
    heroBonusHp: heroLv === 2 ? 280 : heroLv === 1 ? 140 : 0,
    heroSkillCdReduction: heroLv === 2 ? 3.0 : heroLv === 1 ? 1.5 : 0,
    fortressBonusHp: fortLv === 2 ? 8 : fortLv === 1 ? 4 : 0,
    repairCost: fortLv === 2 ? 35 : fortLv === 1 ? 45 : 60,
  };
}

export function getSpentStars(levels: Partial<TechLevels> | undefined): number {
  let spent = 0;
  for (const node of TECH_TREE_NODES) {
    const lv = levels?.[node.id] ?? 0;
    if (lv >= 1) spent += node.costPerLevel[0];
    if (lv >= 2) spent += node.costPerLevel[1];
  }
  return spent;
}

export function getBonusQuizStars(totalQuizzesCorrect: number): number {
  // +1 bonus star for every 4 STEM quizzes answered correctly (max +3 bonus stars)
  return Math.min(3, Math.floor(totalQuizzesCorrect / 4));
}
