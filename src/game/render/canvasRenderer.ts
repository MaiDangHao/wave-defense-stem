import { ENEMY_DEFINITIONS } from '../../data/enemies';
import { DEFAULT_MAP } from '../../data/map';
import { TOWER_DEFINITIONS, getTowerStats } from '../../data/towers';
import { getCanvasSpriteImage } from '../../scene/spriteTextures';
import {
  WORLD_X_MAX,
  WORLD_X_MIN,
  WORLD_Y_MAX,
  WORLD_Y_MIN,
  computeViewport,
  degToRad,
  formatTowerFormula,
  sampleTrajectoryPoints,
  worldToScreen,
  type ViewportTransform,
} from '../math';
import type { Enemy, GameState, Tower, TowerType, Vec2 } from '../types';

export function renderGame(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  canvasWidth: number,
  canvasHeight: number,
  nowSec: number
): ViewportTransform {
  const vp = computeViewport(canvasWidth, canvasHeight, 30);

  // 1. Background
  const bgGrad = ctx.createRadialGradient(
    canvasWidth * 0.5,
    canvasHeight * 0.45,
    40,
    canvasWidth * 0.5,
    canvasHeight * 0.5,
    Math.max(canvasWidth, canvasHeight) * 0.72
  );
  bgGrad.addColorStop(0, '#0f1d33');
  bgGrad.addColorStop(1, '#070d19');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // 2. Coordinate Grid & Axes (Oxy)
  drawCoordinateGrid(ctx, vp, state.academicMode);

  // 3. Blood Vessel Path & Waypoints
  drawPath(ctx, vp, state.academicMode, nowSec);

  // 4. Entry Portal & Fortress Core
  drawSpawnAndFortress(ctx, vp, state, nowSec);

  // 5. Tower Ranges (selected tower prominent, others subtle)
  for (const tower of state.towers) {
    const isSelected = tower.id === state.selectedTowerId;
    drawTowerRange(ctx, vp, tower, isSelected, state.academicMode);
  }

  // 6. Placement Preview
  if (state.placingTowerType && state.hoverWorldPos) {
    drawPlacementPreview(
      ctx,
      vp,
      state.placingTowerType,
      state.hoverWorldPos,
      state.placementValid
    );
  }

  // 7. Towers
  for (const tower of state.towers) {
    const isSelected = tower.id === state.selectedTowerId;
    drawTower(ctx, vp, tower, isSelected, state.academicMode, nowSec);
  }

  // 8. Academic live distance lines (tower -> current target)
  if (state.academicMode) {
    drawAcademicTargetLines(ctx, vp, state.towers);
  }

  // 9. Enemies
  for (const enemy of state.enemies) {
    drawEnemy(ctx, vp, enemy, nowSec);
  }

  // 10. Projectiles
  drawProjectiles(ctx, vp, state);

  // 11. Particles & Floating texts
  drawParticles(ctx, vp, state);
  drawFloatingTexts(ctx, vp, state);

  // 12. Selected Tower Formula Callout (Academic Mode)
  if (state.academicMode && state.selectedTowerId) {
    const selected = state.towers.find((t) => t.id === state.selectedTowerId);
    if (selected) {
      drawFormulaCallout(ctx, vp, selected);
    }
  }

  // 13. Cursor Coordinate Pill
  if (state.hoverWorldPos) {
    drawCursorCoordBadge(ctx, state.hoverWorldPos, state.academicMode);
  }

  return vp;
}

function drawCoordinateGrid(
  ctx: CanvasRenderingContext2D,
  vp: ViewportTransform,
  academicMode: boolean
): void {
  const topLeft = worldToScreen({ x: WORLD_X_MIN, y: WORLD_Y_MAX }, vp);
  const bottomRight = worldToScreen({ x: WORLD_X_MAX, y: WORLD_Y_MIN }, vp);

  // Playable area border
  ctx.save();
  ctx.fillStyle = 'rgba(15, 28, 50, 0.52)';
  ctx.fillRect(
    topLeft.x,
    topLeft.y,
    bottomRight.x - topLeft.x,
    bottomRight.y - topLeft.y
  );

  // Grid lines
  ctx.lineWidth = 1;
  ctx.strokeStyle = academicMode
    ? 'rgba(148, 163, 184, 0.16)'
    : 'rgba(148, 163, 184, 0.06)';

  ctx.beginPath();
  for (let x = WORLD_X_MIN; x <= WORLD_X_MAX; x++) {
    const p1 = worldToScreen({ x, y: WORLD_Y_MIN }, vp);
    const p2 = worldToScreen({ x, y: WORLD_Y_MAX }, vp);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  for (let y = WORLD_Y_MIN; y <= WORLD_Y_MAX; y++) {
    const p1 = worldToScreen({ x: WORLD_X_MIN, y }, vp);
    const p2 = worldToScreen({ x: WORLD_X_MAX, y }, vp);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  ctx.stroke();

  // Axes Ox & Oy
  const oxLeft = worldToScreen({ x: WORLD_X_MIN, y: 0 }, vp);
  const oxRight = worldToScreen({ x: WORLD_X_MAX, y: 0 }, vp);
  const oyBottom = worldToScreen({ x: 0, y: WORLD_Y_MIN }, vp);
  const oyTop = worldToScreen({ x: 0, y: WORLD_Y_MAX }, vp);

  ctx.strokeStyle = academicMode
    ? 'rgba(56, 189, 248, 0.55)'
    : 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = academicMode ? 1.8 : 1;
  ctx.beginPath();
  ctx.moveTo(oxLeft.x, oxLeft.y);
  ctx.lineTo(oxRight.x, oxRight.y);
  ctx.moveTo(oyBottom.x, oyBottom.y);
  ctx.lineTo(oyTop.x, oyTop.y);
  ctx.stroke();

  if (academicMode) {
    // Axis arrows
    ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.beginPath();
    ctx.moveTo(oxRight.x, oxRight.y);
    ctx.lineTo(oxRight.x - 8, oxRight.y - 4);
    ctx.lineTo(oxRight.x - 8, oxRight.y + 4);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(oyTop.x, oyTop.y);
    ctx.lineTo(oyTop.x - 4, oyTop.y + 8);
    ctx.lineTo(oyTop.x + 4, oyTop.y + 8);
    ctx.closePath();
    ctx.fill();

    // Axis labels
    ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = 'rgba(186, 230, 253, 0.9)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('x', oxRight.x - 4, oxRight.y - 7);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('y', oyTop.x + 7, oyTop.y + 4);

    // Tick numbers
    ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let x = WORLD_X_MIN + 1; x <= WORLD_X_MAX - 1; x += 2) {
      if (x === 0) continue;
      const p = worldToScreen({ x, y: 0 }, vp);
      ctx.fillText(String(x), p.x, p.y + 4);
    }
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let y = WORLD_Y_MIN + 1; y <= WORLD_Y_MAX - 1; y += 2) {
      if (y === 0) continue;
      const p = worldToScreen({ x: 0, y }, vp);
      ctx.fillText(String(y), p.x - 5, p.y);
    }
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('O', vp.offsetX - 5, vp.offsetY + 4);
  }

  // Outer frame
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(
    topLeft.x,
    topLeft.y,
    bottomRight.x - topLeft.x,
    bottomRight.y - topLeft.y
  );
  ctx.restore();
}

function drawPath(
  ctx: CanvasRenderingContext2D,
  vp: ViewportTransform,
  academicMode: boolean,
  nowSec: number
): void {
  const pts = DEFAULT_MAP.waypoints.map((w) => worldToScreen(w, vp));
  if (pts.length < 2) return;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Outer vessel glow
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.strokeStyle = 'rgba(225, 29, 72, 0.22)';
  ctx.lineWidth = vp.scale * 1.15;
  ctx.stroke();

  // Inner vessel lane
  ctx.strokeStyle = 'rgba(136, 19, 55, 0.55)';
  ctx.lineWidth = vp.scale * 0.78;
  ctx.stroke();

  // Animated dashed center flow
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.48)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 10]);
  ctx.lineDashOffset = -nowSec * 28;
  ctx.stroke();
  ctx.setLineDash([]);

  // Waypoint coordinate labels in Academic Mode
  if (academicMode) {
    ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    for (let i = 1; i < DEFAULT_MAP.waypoints.length - 1; i++) {
      const wp = DEFAULT_MAP.waypoints[i];
      const sp = pts[i];
      ctx.fillStyle = 'rgba(253, 164, 175, 0.75)';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`(${wp.x}, ${wp.y})`, sp.x, sp.y - 7);
    }
  }
  ctx.restore();
}

function drawSpawnAndFortress(
  ctx: CanvasRenderingContext2D,
  vp: ViewportTransform,
  state: GameState,
  nowSec: number
): void {
  // Spawn portal
  const spawn = worldToScreen(DEFAULT_MAP.spawnPos, vp);
  ctx.save();
  const pulse = 0.85 + 0.15 * Math.sin(nowSec * 4);
  ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
  ctx.beginPath();
  ctx.arc(spawn.x, spawn.y, vp.scale * 0.55 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(spawn.x, spawn.y, vp.scale * 0.38, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = '700 10px system-ui, sans-serif';
  ctx.fillStyle = '#fecdd3';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText('NGÕ XÂM NHẬP', spawn.x + 6, spawn.y - vp.scale * 0.45);

  // Fortress core
  const fort = worldToScreen(DEFAULT_MAP.fortressPos, vp);
  const hpRatio = Math.max(0, state.hp / state.maxHp);
  const fortRadius = vp.scale * 0.62;

  ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
  ctx.beginPath();
  ctx.arc(fort.x, fort.y, fortRadius * 1.28, 0, Math.PI * 2);
  ctx.fill();

  // Hexagon citadel or neon SVG sprite
  const fortImg = getCanvasSpriteImage('fortress');
  if (fortImg) {
    const size = fortRadius * 2.4;
    ctx.drawImage(fortImg, fort.x - size / 2, fort.y - size / 2, size, size);
  } else {
    ctx.fillStyle = '#0c4a6e';
    ctx.strokeStyle = hpRatio > 0.35 ? '#38bdf8' : '#f43f5e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const vx = fort.x + Math.cos(a) * fortRadius;
      const vy = fort.y + Math.sin(a) * fortRadius;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // HP arc
  ctx.strokeStyle = hpRatio > 0.35 ? '#34d399' : '#fb7185';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(
    fort.x,
    fort.y,
    fortRadius * 1.15,
    -Math.PI / 2,
    -Math.PI / 2 + Math.PI * 2 * hpRatio
  );
  ctx.stroke();

  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillStyle = '#e0f2fe';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${state.hp}`, fort.x, fort.y);

  ctx.font = '700 10px system-ui, sans-serif';
  ctx.fillStyle = '#bae6fd';
  ctx.textBaseline = 'bottom';
  ctx.fillText('THÀNH TRÌ', fort.x, fort.y - fortRadius * 1.28);
  ctx.restore();
}

function drawTowerRange(
  ctx: CanvasRenderingContext2D,
  vp: ViewportTransform,
  tower: Tower,
  isSelected: boolean,
  academicMode: boolean
): void {
  const stats = getTowerStats(tower.type, tower.level);
  const def = TOWER_DEFINITIONS[tower.type];
  const center = worldToScreen(tower.pos, vp);
  const alphaFill = isSelected ? 0.16 : academicMode ? 0.06 : 0.03;
  const alphaStroke = isSelected ? 0.85 : academicMode ? 0.35 : 0.16;

  ctx.save();
  if (tower.type === 'macrophage') {
    const rPx = stats.range * vp.scale;
    ctx.fillStyle = hexToRgba(def.color, alphaFill);
    ctx.strokeStyle = hexToRgba(def.color, alphaStroke);
    ctx.lineWidth = isSelected ? 2 : 1;
    ctx.beginPath();
    ctx.arc(center.x, center.y, rPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (tower.type === 'tcell') {
    const rPx = stats.range * vp.scale;
    const halfRad = degToRad((stats.sectorAngleDeg ?? 70) / 2);
    // In screen space, +y is DOWN, so math angle +alpha becomes canvas angle -alpha
    const centerScreenAngle = -degToRad(tower.aimAngleDeg);
    ctx.fillStyle = hexToRgba(def.color, alphaFill);
    ctx.strokeStyle = hexToRgba(def.color, alphaStroke);
    ctx.lineWidth = isSelected ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.arc(
      center.x,
      center.y,
      rPx,
      centerScreenAngle - halfRad,
      centerScreenAngle + halfRad
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // B-cell parabolic / linear trajectory
    const pts = sampleTrajectoryPoints(
      tower.pos,
      tower.aimAngleDeg,
      tower.curvature,
      stats.range,
      30
    );
    ctx.strokeStyle = hexToRgba(def.color, isSelected ? 0.9 : 0.45);
    ctx.lineWidth = isSelected ? 3 : 1.8;
    ctx.setLineDash(isSelected ? [6, 5] : [4, 6]);
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const sp = worldToScreen(p, vp);
      if (idx === 0) ctx.moveTo(sp.x, sp.y);
      else ctx.lineTo(sp.x, sp.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // End marker
    const endSp = worldToScreen(pts[pts.length - 1], vp);
    ctx.fillStyle = hexToRgba(def.color, isSelected ? 0.95 : 0.5);
    ctx.beginPath();
    ctx.arc(endSp.x, endSp.y, isSelected ? 4.5 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPlacementPreview(
  ctx: CanvasRenderingContext2D,
  vp: ViewportTransform,
  type: TowerType,
  pos: Vec2,
  valid: boolean
): void {
  const stats = getTowerStats(type, 1);
  const color = valid ? '#34d399' : '#fb7185';
  const center = worldToScreen(pos, vp);

  ctx.save();
  if (type === 'macrophage') {
    ctx.fillStyle = hexToRgba(color, 0.16);
    ctx.strokeStyle = hexToRgba(color, 0.85);
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(center.x, center.y, stats.range * vp.scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'tcell') {
    const halfRad = degToRad((stats.sectorAngleDeg ?? 68) / 2);
    ctx.fillStyle = hexToRgba(color, 0.16);
    ctx.strokeStyle = hexToRgba(color, 0.85);
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.arc(center.x, center.y, stats.range * vp.scale, -halfRad, halfRad);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    const pts = sampleTrajectoryPoints(pos, 0, 0, stats.range, 24);
    ctx.strokeStyle = hexToRgba(color, 0.85);
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const sp = worldToScreen(p, vp);
      if (idx === 0) ctx.moveTo(sp.x, sp.y);
      else ctx.lineTo(sp.x, sp.y);
    });
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Ghost core
  ctx.fillStyle = hexToRgba(color, 0.45);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(center.x, center.y, vp.scale * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Coordinate label
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = valid ? '#a7f3d0' : '#fecdd3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(
    `(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`,
    center.x,
    center.y - vp.scale * 0.55
  );
  ctx.restore();
}

function drawTower(
  ctx: CanvasRenderingContext2D,
  vp: ViewportTransform,
  tower: Tower,
  isSelected: boolean,
  academicMode: boolean,
  nowSec: number
): void {
  const def = TOWER_DEFINITIONS[tower.type];
  const center = worldToScreen(tower.pos, vp);
  const baseR = vp.scale * 0.42;
  const pulse = tower.pulseTimer > 0 ? 1 + tower.pulseTimer * 0.5 : 1;

  ctx.save();
  ctx.translate(center.x, center.y);

  // Selection halo
  if (isSelected) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 1.32, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Toxin debuff ring
  if (tower.toxinDebuffTimer > 0) {
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 1.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.scale(pulse, pulse);

  if (tower.type === 'macrophage') {
    // Organic wavy cell membrane
    ctx.fillStyle = hexToRgba(def.color, 0.92);
    ctx.strokeStyle = def.accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const lobes = 8;
    for (let i = 0; i <= lobes * 6; i++) {
      const a = (i / (lobes * 6)) * Math.PI * 2;
      const r = baseR * (0.9 + 0.14 * Math.sin(a * lobes + nowSec * 3));
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Nucleus
    ctx.fillStyle = '#064e3b';
    ctx.beginPath();
    ctx.arc(-2, -1, baseR * 0.36, 0, Math.PI * 2);
    ctx.fill();
  } else if (tower.type === 'bcell') {
    // Sleek plasma B-cell with directional antibody nozzle
    const screenAngle = -degToRad(tower.aimAngleDeg);
    ctx.rotate(screenAngle);

    ctx.fillStyle = hexToRgba(def.color, 0.92);
    ctx.strokeStyle = def.accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Y-shaped antibody emitter pointing forward (+x in rotated space)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(baseR * 0.8, 0);
    ctx.lineTo(baseR * 1.15, -baseR * 0.32);
    ctx.moveTo(baseR * 0.8, 0);
    ctx.lineTo(baseR * 1.15, baseR * 0.32);
    ctx.stroke();
  } else {
    // T-cell directional triangular striker
    const screenAngle = -degToRad(tower.aimAngleDeg);
    ctx.rotate(screenAngle);

    ctx.fillStyle = hexToRgba(def.color, 0.92);
    ctx.strokeStyle = def.accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(baseR * 1.15, 0);
    ctx.lineTo(-baseR * 0.85, -baseR * 0.8);
    ctx.lineTo(-baseR * 0.5, 0);
    ctx.lineTo(-baseR * 0.85, baseR * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(-baseR * 0.1, 0, baseR * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Level pips under tower
  ctx.save();
  for (let i = 0; i < tower.level; i++) {
    const offsetX = (i - (tower.level - 1) / 2) * 7;
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(center.x + offsetX, center.y + baseR + 6, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Coordinate tag in Academic Mode
  if (academicMode && isSelected) {
    ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(
      `(${tower.pos.x.toFixed(1)}, ${tower.pos.y.toFixed(1)})`,
      center.x,
      center.y + baseR + 11
    );
  }
  ctx.restore();
}

function drawAcademicTargetLines(
  ctx: CanvasRenderingContext2D,
  vp: ViewportTransform,
  towers: Tower[]
): void {
  ctx.save();
  ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  for (const tower of towers) {
    if (!tower.lastTargetPos || tower.lastTargetDist === null) continue;
    const a = worldToScreen(tower.pos, vp);
    const b = worldToScreen(tower.lastTargetPos, vp);

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.setLineDash([]);

    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    ctx.fillStyle = 'rgba(226, 232, 240, 0.82)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`d=${tower.lastTargetDist.toFixed(1)}`, midX, midY - 2);
  }
  ctx.restore();
}

function drawEnemy(
  ctx: CanvasRenderingContext2D,
  vp: ViewportTransform,
  enemy: Enemy,
  nowSec: number
): void {
  const def = ENEMY_DEFINITIONS[enemy.type];
  const sp = worldToScreen(enemy.pos, vp);
  const r = enemy.radius * vp.scale;

  ctx.save();
  ctx.translate(sp.x, sp.y);

  // Toxin aura
  if (enemy.type === 'toxin' && enemy.opsonizedTimer <= 0) {
    ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, vp.scale * 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Opsonized antibody mark ring
  if (enemy.opsonizedTimer > 0) {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.38, 0, Math.PI * 2);
    ctx.stroke();
  }

  const spriteImg = getCanvasSpriteImage(enemy.type);
  if (spriteImg) {
    const drawSize = r * (enemy.type === 'boss' ? 3.2 : 2.9);
    ctx.drawImage(spriteImg, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
  } else {
    const fill = enemy.hitFlashTimer > 0 ? '#ffffff' : def.color;
    if (enemy.type === 'bacteria') {
      ctx.fillStyle = fill;
      ctx.strokeStyle = enemy.slowTimer > 0 ? '#67e8f9' : def.accentColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-r * 1.15, -r * 0.72, r * 2.3, r * 1.44, r * 0.72);
      ctx.fill();
      ctx.stroke();
    } else if (enemy.type === 'virus') {
      ctx.fillStyle = fill;
      ctx.strokeStyle = enemy.slowTimer > 0 ? '#67e8f9' : def.accentColor;
      ctx.lineWidth = 1.6;
      const spikes = 8;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 + nowSec * 1.8;
        const rad = i % 2 === 0 ? r * 1.25 : r * 0.72;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (enemy.type === 'toxin') {
      ctx.fillStyle = fill;
      ctx.strokeStyle = def.accentColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.15);
      ctx.lineTo(r * 1.05, 0);
      ctx.lineTo(0, r * 1.15);
      ctx.lineTo(-r * 1.05, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = fill;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + nowSec * 0.9;
        const rad = i % 2 === 0 ? r * 1.15 : r * 0.85;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // HP bar
  const barW = Math.max(24, r * 2.4);
  const barH = enemy.type === 'boss' ? 6 : 4;
  const barY = -r - 10;
  const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(-barW / 2, barY, barW, barH);
  ctx.fillStyle = hpRatio > 0.45 ? '#4ade80' : '#fb7185';
  ctx.fillRect(-barW / 2, barY, barW * hpRatio, barH);

  ctx.restore();
}

function drawProjectiles(
  ctx: CanvasRenderingContext2D,
  vp: ViewportTransform,
  state: GameState
): void {
  ctx.save();
  for (const proj of state.projectiles) {
    if (proj.trail.length > 1) {
      ctx.strokeStyle = hexToRgba(proj.color, 0.5);
      ctx.lineWidth = proj.towerType === 'bcell' ? 3 : 2;
      ctx.beginPath();
      proj.trail.forEach((pt, idx) => {
        const sp = worldToScreen(pt, vp);
        if (idx === 0) ctx.moveTo(sp.x, sp.y);
        else ctx.lineTo(sp.x, sp.y);
      });
      ctx.stroke();
    }

    const sp = worldToScreen(proj.pos, vp);
    ctx.fillStyle = proj.color;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, Math.max(3, proj.radius * vp.scale), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, Math.max(1.5, proj.radius * vp.scale * 0.45), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  vp: ViewportTransform,
  state: GameState
): void {
  ctx.save();
  for (const p of state.particles) {
    const sp = worldToScreen(p.pos, vp);
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = hexToRgba(p.color, alpha);
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFloatingTexts(
  ctx: CanvasRenderingContext2D,
  vp: ViewportTransform,
  state: GameState
): void {
  ctx.save();
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const ft of state.floatingTexts) {
    const sp = worldToScreen(ft.pos, vp);
    const alpha = Math.max(0, ft.life / ft.maxLife);
    ctx.fillStyle = hexToRgba(ft.color, alpha);
    ctx.fillText(ft.text, sp.x, sp.y);
  }
  ctx.restore();
}

function drawFormulaCallout(
  ctx: CanvasRenderingContext2D,
  vp: ViewportTransform,
  tower: Tower
): void {
  const stats = getTowerStats(tower.type, tower.level);
  const formula = formatTowerFormula(tower, stats.range, stats.sectorAngleDeg);
  const sp = worldToScreen(tower.pos, vp);

  ctx.save();
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  const paddingX = 8;
  const textW = ctx.measureText(formula).width;
  const boxW = textW + paddingX * 2;
  const boxH = 22;

  let bx = sp.x - boxW / 2;
  let by = sp.y - vp.scale * 0.9 - boxH;
  bx = Math.max(10, Math.min(vp.canvasWidth - boxW - 10, bx));
  by = Math.max(10, by);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e0f2fe';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(formula, bx + boxW / 2, by + boxH / 2);
  ctx.restore();
}

function drawCursorCoordBadge(
  ctx: CanvasRenderingContext2D,
  worldPos: Vec2,
  academicMode: boolean
): void {
  if (!academicMode) return;
  const text = `Tọa độ con trỏ: (${worldPos.x.toFixed(1)}, ${worldPos.y.toFixed(1)})`;
  ctx.save();
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(12, 10, w, 24, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 20, 22);
  ctx.restore();
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(255,255,255,${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
