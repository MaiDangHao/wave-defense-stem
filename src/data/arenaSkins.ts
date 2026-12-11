export type ArenaSkinId = 'bio_neon' | 'obsidian_lab' | 'sterile_jade';

export interface ArenaSkinConfig {
  id: ArenaSkinId;
  name: string;
  subtitle: string;
  bgColor: string;
  deskColor: string;
  boardColor: string;
  frameColor: string;
  gridColor: string;
  axisColor: string;
  vesselOuterColor: string;
  vesselInnerColor: string;
  flaskColorLeft: string;
  flaskColorRight: string;
  hemiSky: string;
  hemiGround: string;
  rimColor: string;
  previewAccent: string;
}

export const ARENA_SKINS: Record<ArenaSkinId, ArenaSkinConfig> = {
  bio_neon: {
    id: 'bio_neon',
    name: 'Phòng Lab Neon Sinh Học',
    subtitle: 'Nền Dark Slate sâu, mạch máu phát sáng đỏ thẫm & trục Oxy xanh lam',
    bgColor: '#060c18',
    deskColor: '#0b1424',
    boardColor: '#0f1c32',
    frameColor: '#1e293b',
    gridColor: '#334155',
    axisColor: '#38bdf8',
    vesselOuterColor: '#4c0519',
    vesselInnerColor: '#be123c',
    flaskColorLeft: '#22c55e',
    flaskColorRight: '#38bdf8',
    hemiSky: '#bae6fd',
    hemiGround: '#1e1b4b',
    rimColor: '#38bdf8',
    previewAccent: '#38bdf8',
  },
  obsidian_lab: {
    id: 'obsidian_lab',
    name: 'Lò Phản Ứng Obsidian',
    subtitle: 'Đá bazan đen tuyền, viền đồng thau cổ & mạch năng lượng hổ phách',
    bgColor: '#09070a',
    deskColor: '#141016',
    boardColor: '#1a151d',
    frameColor: '#452b16',
    gridColor: '#3f3547',
    axisColor: '#f59e0b',
    vesselOuterColor: '#450a0a',
    vesselInnerColor: '#ea580c',
    flaskColorLeft: '#f59e0b',
    flaskColorRight: '#f43f5e',
    hemiSky: '#fde68a',
    hemiGround: '#1c1917',
    rimColor: '#fb923c',
    previewAccent: '#f59e0b',
  },
  sterile_jade: {
    id: 'sterile_jade',
    name: 'Thánh Đường Ngọc Bích',
    subtitle: 'Phòng sạch ngọc lục bảo, ánh sáng plasma lạnh & độ tương phản cao',
    bgColor: '#041210',
    deskColor: '#081d1a',
    boardColor: '#0d2925',
    frameColor: '#115e59',
    gridColor: '#1f4e48',
    axisColor: '#2dd4bf',
    vesselOuterColor: '#3b0764',
    vesselInnerColor: '#db2777',
    flaskColorLeft: '#14b8a6',
    flaskColorRight: '#a855f7',
    hemiSky: '#99f6e4',
    hemiGround: '#042f2e',
    rimColor: '#2dd4bf',
    previewAccent: '#2dd4bf',
  },
};

export const ARENA_SKIN_LIST: ArenaSkinConfig[] = [
  ARENA_SKINS.bio_neon,
  ARENA_SKINS.obsidian_lab,
  ARENA_SKINS.sterile_jade,
];
