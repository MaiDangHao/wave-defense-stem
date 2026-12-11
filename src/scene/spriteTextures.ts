import * as THREE from 'three';

export type SpriteKey =
  | 'bacteria'
  | 'virus'
  | 'toxin'
  | 'boss'
  | 'fortress'
  | 'macrophage'
  | 'bcell'
  | 'tcell'
  | 'guard_idle'
  | 'guard_combat'
  | 'hero_idle'
  | 'hero_move'
  | 'hero_skill';

export const LOGO_PATH = '/sprites/logo.png';
export const CAMPAIGN_MAP_PATH = '/sprites/campaign_map.jpg';

export const SPRITE_PATHS: Record<SpriteKey, string> = {
  bacteria: '/sprites/bacteria.png',
  virus: '/sprites/virus.png',
  toxin: '/sprites/toxin.png',
  boss: '/sprites/boss.png',
  fortress: '/sprites/fortress.png',
  macrophage: '/sprites/macrophage.png',
  bcell: '/sprites/bcell.png',
  tcell: '/sprites/tcell.png',
  guard_idle: '/sprites/guard_idle.png',
  guard_combat: '/sprites/guard_combat.png',
  hero_idle: '/sprites/hero_red_idle.png',
  hero_move: '/sprites/hero_red_move.png',
  hero_skill: '/sprites/hero_red_skill.png',
};

/**
 * Natural width/height aspect ratios of the extracted PNG sprites
 * so Three.js billboards never stretch or squash the artwork.
 */
export const SPRITE_ASPECT: Record<SpriteKey, number> = {
  fortress: 442 / 392,
  bacteria: 168 / 138,
  virus: 154 / 134,
  toxin: 158 / 138,
  boss: 178 / 150,
  macrophage: 194 / 150,
  bcell: 202 / 148,
  tcell: 196 / 150,
  guard_idle: 162 / 165,
  guard_combat: 198 / 162,
  hero_idle: 220 / 266,
  hero_move: 132 / 116,
  hero_skill: 206 / 142,
};

const threeTextureCache = new Map<SpriteKey, THREE.Texture>();
const textureLoader = new THREE.TextureLoader();

export function getThreeSpriteTexture(key: SpriteKey): THREE.Texture {
  const existing = threeTextureCache.get(key);
  if (existing) return existing;

  const tex = textureLoader.load(SPRITE_PATHS[key]);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  threeTextureCache.set(key, tex);
  return tex;
}

const htmlImageCache = new Map<SpriteKey, HTMLImageElement>();

export function getCanvasSpriteImage(key: SpriteKey): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  const existing = htmlImageCache.get(key);
  if (existing) return existing.complete && existing.naturalWidth > 0 ? existing : null;

  const img = new Image();
  img.src = SPRITE_PATHS[key];
  htmlImageCache.set(key, img);
  return null;
}
