import * as THREE from 'three';
import { ARENA_SKINS, type ArenaSkinId } from '../data/arenaSkins';
import { getMapById, type MapId } from '../data/map';

const floorTexCache = new Map<string, THREE.CanvasTexture>();

/**
 * Generates a high-res (1200x720) Tactical Game Floor CanvasTexture for the 20x12 Oxy arena.
 * Bakes biome terrain texture, hexagonal tactical cells, concentric radar rings around O(0,0),
 * and crisp numeric Oxy axis ticks directly onto the 3D arena surface.
 */
export function getArenaFloorTexture(
  mapId: MapId,
  skinId: ArenaSkinId,
  academicMode: boolean
): THREE.CanvasTexture {
  const cacheKey = `${mapId}_${skinId}_${academicMode ? '1' : '0'}`;
  const cached = floorTexCache.get(cacheKey);
  if (cached) return cached;

  const W = 1200;
  const H = 720;
  const pxPerUnit = W / 20; // 60 px per world unit (20x12)
  const cx = W / 2;
  const cy = H / 2;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const skin = ARENA_SKINS[skinId];
  const map = getMapById(mapId);

  // 1. Rich Radial Biome Base
  const baseGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, W * 0.62);
  if (mapId === 'bloodstream') {
    baseGrad.addColorStop(0, '#16253f');
    baseGrad.addColorStop(0.55, '#0f1b30');
    baseGrad.addColorStop(1, '#0a1222');
  } else if (mapId === 'lymph_junction') {
    baseGrad.addColorStop(0, '#0e2d44');
    baseGrad.addColorStop(0.55, '#0b1e34');
    baseGrad.addColorStop(1, '#071324');
  } else {
    baseGrad.addColorStop(0, '#22153d');
    baseGrad.addColorStop(0.55, '#15102a');
    baseGrad.addColorStop(1, '#0b0918');
  }
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle Organic Biome Pools / Cellular Texture
  const pools =
    mapId === 'bloodstream'
      ? [
          { x: -7, y: -4, r: 2.6, c: 'rgba(244, 63, 94, 0.08)' },
          { x: 7, y: 4, r: 2.8, c: 'rgba(56, 189, 248, 0.09)' },
          { x: -2, y: 4.5, r: 2.2, c: 'rgba(34, 197, 94, 0.07)' },
          { x: 3, y: -4.2, r: 2.5, c: 'rgba(245, 158, 11, 0.07)' },
        ]
      : mapId === 'lymph_junction'
        ? [
            { x: 0, y: 0, r: 3.4, c: 'rgba(56, 189, 248, 0.13)' },
            { x: -7.5, y: 3.5, r: 2.4, c: 'rgba(45, 212, 191, 0.09)' },
            { x: 7.5, y: -3.5, r: 2.4, c: 'rgba(99, 102, 241, 0.09)' },
          ]
        : [
            { x: -7, y: 4, r: 2.6, c: 'rgba(168, 85, 247, 0.14)' },
            { x: 2, y: -3.5, r: 2.8, c: 'rgba(16, 185, 129, 0.11)' },
            { x: 7.5, y: -1, r: 2.4, c: 'rgba(232, 121, 249, 0.11)' },
            { x: -3, y: 0.5, r: 2.4, c: 'rgba(139, 92, 246, 0.1)' },
          ];

  for (const p of pools) {
    const gx = cx + p.x * pxPerUnit;
    const gy = cy - p.y * pxPerUnit;
    const gr = p.r * pxPerUnit;
    const rg = ctx.createRadialGradient(gx, gy, 4, gx, gy, gr);
    rg.addColorStop(0, p.c);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Subtle Hexagonal Tactical Pattern across the Floor
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.055)';
  ctx.lineWidth = 1;
  const hexR = 26;
  const hexH = Math.sqrt(3) * hexR;
  for (let row = -1; row < H / hexH + 2; row++) {
    for (let col = -1; col < W / (hexR * 1.5) + 2; col++) {
      const hx = col * hexR * 1.5;
      const hy = row * hexH + (col % 2 === 0 ? 0 : hexH / 2);
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const ang = (Math.PI / 3) * s;
        const vx = hx + Math.cos(ang) * hexR;
        const vy = hy + Math.sin(ang) * hexR;
        if (s === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  // 4. Concentric Holographic Radar Rings centered at O(0,0)
  ctx.save();
  ctx.strokeStyle = academicMode
    ? 'rgba(56, 189, 248, 0.14)'
    : 'rgba(56, 189, 248, 0.06)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([8, 8]);
  for (const rUnits of [2, 4, 6]) {
    ctx.beginPath();
    ctx.arc(cx, cy, rUnits * pxPerUnit, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();

  // 5. Fine Oxy Coordinate Grid (Subtle dashed tactical grid)
  ctx.strokeStyle = academicMode
    ? 'rgba(148, 163, 184, 0.14)'
    : 'rgba(148, 163, 184, 0.05)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = -9; x <= 9; x++) {
    if (x === 0) continue;
    const sx = cx + x * pxPerUnit;
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, H);
  }
  for (let y = -5; y <= 5; y++) {
    if (y === 0) continue;
    const sy = cy - y * pxPerUnit;
    ctx.moveTo(0, sy);
    ctx.lineTo(W, sy);
  }
  ctx.stroke();

  // Crosshair dots at every even integer intersection
  if (academicMode) {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
    for (let x = -8; x <= 8; x += 2) {
      for (let y = -4; y <= 4; y += 2) {
        if (x === 0 || y === 0) continue;
        ctx.beginPath();
        ctx.arc(cx + x * pxPerUnit, cy - y * pxPerUnit, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 6. Glowing Tactical Ox & Oy Axes + Crisp Baked Numbers
  const axisCol = skin.axisColor;
  ctx.save();
  ctx.strokeStyle = axisCol;
  ctx.globalAlpha = academicMode ? 0.68 : 0.22;
  ctx.lineWidth = academicMode ? 2.4 : 1.4;
  ctx.beginPath();
  ctx.moveTo(14, cy);
  ctx.lineTo(W - 14, cy);
  ctx.moveTo(cx, 14);
  ctx.lineTo(cx, H - 14);
  ctx.stroke();

  if (academicMode) {
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#bae6fd';
    ctx.font = '700 15px ui-monospace, SFMono-Regular, Menlo, monospace';

    // X-axis ticks & labels
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let x = -8; x <= 8; x += 2) {
      if (x === 0) continue;
      const sx = cx + x * pxPerUnit;
      ctx.fillRect(sx - 1, cy - 5, 2, 10);
      ctx.fillText(String(x), sx, cy + 8);
    }

    // Y-axis ticks & labels
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let y = -4; y <= 4; y += 2) {
      if (y === 0) continue;
      const sy = cy - y * pxPerUnit;
      ctx.fillRect(cx - 5, sy - 1, 10, 2);
      ctx.fillText(String(y), cx - 10, sy);
    }

    // Origin badge O(0,0)
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('O(0,0)', cx - 8, cy + 8);

    // Quadrant subtle tactical watermarks
    ctx.globalAlpha = 0.24;
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillStyle = '#7dd3fc';
    ctx.textAlign = 'right';
    ctx.fillText('GÓC I (+,+)', W - 26, 22);
    ctx.fillStyle = '#6ee7b7';
    ctx.textAlign = 'left';
    ctx.fillText('GÓC II (−,+)', 26, 22);
    ctx.fillStyle = '#d8b4fe';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('GÓC III (−,−)', 26, H - 20);
    ctx.fillStyle = '#fcd34d';
    ctx.textAlign = 'right';
    ctx.fillText('GÓC IV (+,−)', W - 26, H - 20);
  }
  ctx.restore();

  // 7. Outer Tactical Corner Brackets
  ctx.strokeStyle = map.accentColor;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 4;
  const bLen = 44;
  const pad = 12;
  ctx.beginPath();
  // TL
  ctx.moveTo(pad, pad + bLen);
  ctx.lineTo(pad, pad);
  ctx.lineTo(pad + bLen, pad);
  // TR
  ctx.moveTo(W - pad - bLen, pad);
  ctx.lineTo(W - pad, pad);
  ctx.lineTo(W - pad, pad + bLen);
  // BL
  ctx.moveTo(pad, H - pad - bLen);
  ctx.lineTo(pad, H - pad);
  ctx.lineTo(pad + bLen, H - pad);
  // BR
  ctx.moveTo(W - pad - bLen, H - pad);
  ctx.lineTo(W - pad, H - pad);
  ctx.lineTo(W - pad, H - pad - bLen);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  floorTexCache.set(cacheKey, tex);
  return tex;
}
