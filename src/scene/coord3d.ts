import type { Vec2 } from '../game/types';

/**
 * Single source of truth for mapping mathematical Oxy coordinates
 * (x in [-10, 10], y in [-6, 6], +Oy UP) into Three.js 3D space (Y is vertical height).
 */
export function worldTo3D(pt: Vec2, elevation = 0): [number, number, number] {
  return [pt.x, elevation, -pt.y];
}

export function threeToWorld(x3d: number, z3d: number): Vec2 {
  return {
    x: x3d,
    y: -z3d,
  };
}
