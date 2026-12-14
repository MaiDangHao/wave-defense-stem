import { Html, Line } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { soundEngine } from '../audio/soundEngine';
import { ARENA_SKINS, type ArenaSkinId } from '../data/arenaSkins';
import type { MapId } from '../data/map';
import { TOWER_DEFINITIONS, getTowerStats } from '../data/towers';
import { SPELL_CONFIG, stepGame } from '../game/engine';
import {
  degToRad,
  formatTowerFormula,
  sampleTrajectoryPoints,
} from '../game/math';
import type {
  ActiveSpellType,
  AllyBlocker,
  Enemy,
  FloatingText,
  GameState,
  HeroState,
  Projectile,
  ShockwaveEffect,
  Tower,
  TowerType,
  Vec2,
} from '../game/types';
import type { GraphicsQuality } from '../store/settingsStore';
import { BioLabArena3D } from './BioLabArena3D';
import { worldTo3D } from './coord3d';
import { SPRITE_ASPECT, getThreeSpriteTexture } from './spriteTextures';

interface Scene3DProps {
  stateRef: MutableRefObject<GameState>;
  mapId: MapId;
  arenaSkin: ArenaSkinId;
  graphicsQuality: GraphicsQuality;
  academicMode: boolean;
  hideHtmlOverlays: boolean;
  hp: number;
  maxHp: number;
  showFps: boolean;
  fpsBadgeRef: MutableRefObject<HTMLSpanElement | null>;
  onSyncHud: () => void;
  onHoverWorld: (pt: Vec2 | null) => void;
  onClickWorld: (pt: Vec2) => void;
}

export function Scene3D({
  stateRef,
  mapId,
  arenaSkin,
  graphicsQuality,
  academicMode,
  hideHtmlOverlays,
  hp,
  maxHp,
  showFps,
  fpsBadgeRef,
  onSyncHud,
  onHoverWorld,
  onClickWorld,
}: Scene3DProps) {
  const skin = ARENA_SKINS[arenaSkin];

  return (
    <Canvas
      shadows
      dpr={graphicsQuality === 'high' ? [1, 1.5] : 1}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 14.8, 11.4], fov: 44, near: 0.5, far: 100 }}
      onCreated={({ camera }) => {
        camera.lookAt(0, 0, 0.35);
      }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <color attach="background" args={[skin.bgColor]} />
      <fogExp2 attach="fog" args={[skin.bgColor, 0.015]} />

      <BioLabArena3D
        mapId={mapId}
        arenaSkin={arenaSkin}
        academicMode={academicMode}
        hideHtmlOverlays={hideHtmlOverlays}
        hp={hp}
        maxHp={maxHp}
        onHoverWorld={onHoverWorld}
        onClickWorld={onClickWorld}
      />

      <DynamicWorldLayer
        stateRef={stateRef}
        academicMode={academicMode}
        hideHtmlOverlays={hideHtmlOverlays}
        showFps={showFps}
        fpsBadgeRef={fpsBadgeRef}
        onSyncHud={onSyncHud}
      />

      {graphicsQuality === 'high' && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.95}
            intensity={0.48}
            radius={0.55}
          />
        </EffectComposer>
      )}
    </Canvas>
  );
}

interface DynamicWorldLayerProps {
  stateRef: MutableRefObject<GameState>;
  academicMode: boolean;
  hideHtmlOverlays: boolean;
  showFps: boolean;
  fpsBadgeRef: MutableRefObject<HTMLSpanElement | null>;
  onSyncHud: () => void;
}

interface RenderSnapshot {
  towers: Tower[];
  enemies: Enemy[];
  allies: AllyBlocker[];
  hero: HeroState;
  shockwaves: ShockwaveEffect[];
  floatingTexts: FloatingText[];
  projectiles: Projectile[];
  selectedTowerId: string | null;
  placingTowerType: TowerType | null;
  activeSpellTargeting: ActiveSpellType | null;
  hoverWorldPos: Vec2 | null;
  placementValid: boolean;
}

const MAX_PARTICLES = 160;

function DynamicWorldLayer({
  stateRef,
  academicMode,
  hideHtmlOverlays,
  showFps,
  fpsBadgeRef,
  onSyncHud,
}: DynamicWorldLayerProps) {
  const [snap, setSnap] = useState<RenderSnapshot>(() => ({
    towers: [],
    enemies: [],
    allies: [],
    hero: {
      pos: { x: 2.5, y: 0.5 },
      targetPos: null,
      hp: 450,
      maxHp: 450,
      atk: 42,
      speed: 4.4,
      pose: 'idle',
      attackCooldown: 0,
      skillCooldown: 0,
      skillAnimTimer: 0,
      respawnTimer: 0,
      selected: false,
    },
    shockwaves: [],
    floatingTexts: [],
    projectiles: [],
    selectedTowerId: null,
    placingTowerType: null,
    activeSpellTargeting: null,
    hoverWorldPos: null,
    placementValid: false,
  }));

  const particlesMeshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  const lastHudSyncRef = useRef(0);
  const lastPhaseRef = useRef<GameState['phase'] | null>(null);
  const lastRenderCommitRef = useRef(0);
  const fpsFramesRef = useRef(0);
  const fpsLastSampleRef = useRef(0);
  const prevShockwaveCountRef = useRef(0);
  const shakeIntensityRef = useRef(0);

  useFrame(({ clock, camera }, delta) => {
    const state = stateRef.current;
    stepGame(state, delta);
    if (state.soundEvents.length > 0) {
      soundEngine.flushEvents(state.soundEvents);
    }

    // Subtle Kingdom Rush camera shake on shockwave blasts
    if (state.shockwaves.length > prevShockwaveCountRef.current) {
      shakeIntensityRef.current = Math.min(0.28, shakeIntensityRef.current + 0.22);
    }
    prevShockwaveCountRef.current = state.shockwaves.length;

    if (shakeIntensityRef.current > 0.005) {
      const s = shakeIntensityRef.current;
      camera.position.set(
        (Math.random() - 0.5) * s,
        14.8 + (Math.random() - 0.5) * s * 0.6,
        11.4 + (Math.random() - 0.5) * s
      );
      shakeIntensityRef.current = Math.max(0, shakeIntensityRef.current - delta * 0.85);
    } else if (
      Math.abs(camera.position.x) > 0.001 ||
      Math.abs(camera.position.y - 14.8) > 0.001 ||
      Math.abs(camera.position.z - 11.4) > 0.001
    ) {
      camera.position.set(0, 14.8, 11.4);
    }

    // Update FPS badge directly via DOM ref (zero React re-renders)
    if (showFps && fpsBadgeRef.current) {
      const nowMs = performance.now();
      if (fpsLastSampleRef.current === 0) {
        fpsLastSampleRef.current = nowMs;
      }
      fpsFramesRef.current += 1;
      const elapsed = nowMs - fpsLastSampleRef.current;
      if (elapsed >= 500) {
        const fps = Math.round((fpsFramesRef.current * 1000) / elapsed);
        fpsBadgeRef.current.textContent = `${fps} FPS`;
        fpsFramesRef.current = 0;
        fpsLastSampleRef.current = nowMs;
      }
    }

    // Update InstancedMesh particle pool directly in WebGL (60 FPS zero-alloc)
    const mesh = particlesMeshRef.current;
    if (mesh) {
      const count = Math.min(state.particles.length, MAX_PARTICLES);
      for (let i = 0; i < count; i++) {
        const p = state.particles[i];
        const ratio = Math.max(0.01, p.life / p.maxLife);
        const [x, , z] = worldTo3D(p.pos, 0);
        dummy.position.set(x, 0.35 + (1 - ratio) * 0.45, z);
        const s = 0.085 * ratio;
        dummy.scale.set(s, s, s);
        dummy.rotation.set(ratio * 4, ratio * 3, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        tempColor.set(p.color);
        mesh.setColorAt(i, tempColor);
      }
      for (let i = count; i < MAX_PARTICLES; i++) {
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    const now = clock.getElapsedTime();

    // Sync HUD immediately on phase transition or ~12 Hz during wave
    if (state.phase !== lastPhaseRef.current) {
      lastPhaseRef.current = state.phase;
      lastHudSyncRef.current = now;
      onSyncHud();
    } else if (state.phase === 'WAVE' && now - lastHudSyncRef.current >= 0.085) {
      lastHudSyncRef.current = now;
      onSyncHud();
    }

    // Sync 3D entity positions at ~30-60Hz smoothly
    if (now - lastRenderCommitRef.current >= 0.025) {
      lastRenderCommitRef.current = now;
      setSnap({
        towers: state.towers.map((t) => ({
          ...t,
          pos: { ...t.pos },
          lastTargetPos: t.lastTargetPos ? { ...t.lastTargetPos } : null,
        })),
        enemies: state.enemies.map((e) => ({ ...e, pos: { ...e.pos } })),
        allies: state.allies.map((a) => ({ ...a, pos: { ...a.pos } })),
        hero: {
          ...state.hero,
          pos: { ...state.hero.pos },
          targetPos: state.hero.targetPos ? { ...state.hero.targetPos } : null,
        },
        shockwaves: state.shockwaves.map((s) => ({ ...s, pos: { ...s.pos } })),
        floatingTexts: state.floatingTexts.slice(-14).map((ft) => ({
          ...ft,
          pos: { ...ft.pos },
        })),
        projectiles: state.projectiles.map((pr) => ({
          ...pr,
          pos: { ...pr.pos },
        })),
        selectedTowerId: state.selectedTowerId,
        placingTowerType: state.placingTowerType,
        activeSpellTargeting: state.activeSpellTargeting,
        hoverWorldPos: state.hoverWorldPos ? { ...state.hoverWorldPos } : null,
        placementValid: state.placementValid,
      });
    }
  });

  const selectedTower = snap.selectedTowerId
    ? snap.towers.find((t) => t.id === snap.selectedTowerId) ?? null
    : null;

  return (
    <group>
      {/* Placed Towers */}
      {snap.towers.map((tower) => (
        <TowerMesh3D
          key={tower.id}
          tower={tower}
          isSelected={tower.id === snap.selectedTowerId}
          academicMode={academicMode}
        />
      ))}

      {/* Placement Ghost Preview */}
      {snap.placingTowerType && snap.hoverWorldPos && (
        <PlacementPreview3D
          type={snap.placingTowerType}
          pos={snap.hoverWorldPos}
          valid={snap.placementValid}
          hideHtmlOverlays={hideHtmlOverlays}
        />
      )}

      {/* Spell Targeting Ring (Kingdom Rush Active Skills) */}
      {snap.activeSpellTargeting && snap.hoverWorldPos && (
        <group position={worldTo3D(snap.hoverWorldPos, 0.08)}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry
              args={[SPELL_CONFIG[snap.activeSpellTargeting].radius, 36]}
            />
            <meshBasicMaterial
              color={
                snap.activeSpellTargeting === 'antibody_storm'
                  ? '#38bdf8'
                  : '#4ade80'
              }
              transparent
              opacity={0.22}
              depthWrite={false}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry
              args={[
                SPELL_CONFIG[snap.activeSpellTargeting].radius - 0.08,
                SPELL_CONFIG[snap.activeSpellTargeting].radius,
                40,
              ]}
            />
            <meshBasicMaterial
              color={
                snap.activeSpellTargeting === 'antibody_storm'
                  ? '#38bdf8'
                  : '#4ade80'
              }
              toneMapped={false}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Expanding Spell Shockwaves */}
      {snap.shockwaves.map((sw) => {
        const alpha = Math.max(0, sw.life / sw.maxLife);
        return (
          <mesh
            key={sw.id}
            position={worldTo3D(sw.pos, 0.09)}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[Math.max(0.05, sw.radius - 0.22), sw.radius, 36]} />
            <meshBasicMaterial
              color={sw.color}
              transparent
              opacity={alpha * 0.9}
              side={THREE.DoubleSide}
              toneMapped={false}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {/* Hero T-Cyto (Free-roaming Kingdom Rush Immune Hero) */}
      <HeroMesh3D hero={snap.hero} hideHtmlOverlays={hideHtmlOverlays} />

      {/* Summoned White Blood Cell Blockers (Guard Idle / Combat PNG Sprites) */}
      {snap.allies.map((ally) => (
        <AllyGuardMesh3D
          key={ally.id}
          ally={ally}
          hideHtmlOverlays={hideHtmlOverlays}
        />
      ))}

      {/* Enemies */}
      {snap.enemies.map((enemy) => (
        <EnemyMesh3D key={enemy.id} enemy={enemy} hideHtmlOverlays={hideHtmlOverlays} />
      ))}

      {/* Projectiles */}
      {snap.projectiles.map((proj) => (
        <mesh key={proj.id} position={worldTo3D(proj.pos, 0.42)}>
          <sphereGeometry args={[proj.towerType === 'bcell' ? 0.16 : 0.12, 10, 10]} />
          <meshStandardMaterial
            color={proj.color}
            emissive={proj.color}
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Academic Live Distance Lines */}
      {academicMode &&
        snap.towers.map((tower) => {
          if (!tower.lastTargetPos || tower.lastTargetDist === null) return null;
          const a = worldTo3D(tower.pos, 0.35);
          const b = worldTo3D(tower.lastTargetPos, 0.35);
          const mid: [number, number, number] = [
            (a[0] + b[0]) / 2,
            0.52,
            (a[2] + b[2]) / 2,
          ];
          return (
            <group key={`dist_${tower.id}`}>
              <Line
                points={[a, b]}
                color="#e2e8f0"
                lineWidth={1.2}
                dashed
                dashSize={0.25}
                gapSize={0.2}
                transparent
                opacity={0.6}
              />
              {!hideHtmlOverlays && (
                <Html position={mid} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
                  <span className="dist-tag">d={tower.lastTargetDist.toFixed(1)}</span>
                </Html>
              )}
            </group>
          );
        })}

      {/* Selected Tower Formula Floating Callout */}
      {academicMode && !hideHtmlOverlays && selectedTower && (
        <Html
          position={worldTo3D(selectedTower.pos, 1.45)}
          center
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="formula-callout-3d">
            {formatTowerFormula(
              selectedTower,
              getTowerStats(selectedTower.type, selectedTower.level).range,
              getTowerStats(selectedTower.type, selectedTower.level).sectorAngleDeg
            )}
          </div>
        </Html>
      )}

      {/* 3D Floating Damage & Status Texts */}
      {!hideHtmlOverlays &&
        snap.floatingTexts.map((ft, idx) => (
          <Html
            key={`ft_${idx}_${ft.text}`}
            position={worldTo3D(ft.pos, 1.35)}
            center
            zIndexRange={[10, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <span
              className="floating-dmg-3d"
              style={{
                color: ft.color,
                opacity: Math.max(0.15, ft.life / ft.maxLife),
              }}
            >
              {ft.text}
            </span>
          </Html>
        ))}

      {/* InstancedMesh Particle Pool */}
      <instancedMesh
        ref={particlesMeshRef}
        args={[undefined, undefined, MAX_PARTICLES]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

function TowerMesh3D({
  tower,
  isSelected,
  academicMode,
}: {
  tower: Tower;
  isSelected: boolean;
  academicMode: boolean;
}) {
  const def = TOWER_DEFINITIONS[tower.type];
  const stats = getTowerStats(tower.type, tower.level);
  const pos3D = worldTo3D(tower.pos, 0);
  const aimRotY = degToRad(tower.aimAngleDeg);
  const towerTex = useMemo(() => getThreeSpriteTexture(tower.type), [tower.type]);
  const spriteHeight = (1.35 + (tower.level - 1) * 0.16) * (1 + (tower.pulseTimer > 0 ? tower.pulseTimer * 0.3 : 0));
  const aspect = SPRITE_ASPECT[tower.type];

  const pedestalColor =
    tower.level === 3 ? '#facc15' : tower.level === 2 ? '#e2e8f0' : '#334155';

  // Build B-Cell trajectory curve points
  const bcellPoints = useMemo(() => {
    if (tower.type !== 'bcell') return null;
    return sampleTrajectoryPoints(
      tower.pos,
      tower.aimAngleDeg,
      tower.curvature,
      stats.range,
      26
    ).map((p) => worldTo3D(p, 0.08));
  }, [tower.type, tower.pos, tower.aimAngleDeg, tower.curvature, stats.range]);

  const towerSpriteRef = useRef<THREE.Sprite>(null);

  useFrame(({ clock }) => {
    if (!towerSpriteRef.current) return;
    const t = clock.getElapsedTime();
    const breath = 1 + Math.sin(t * 3.2 + tower.pos.x) * 0.03;
    const recoil = tower.pulseTimer > 0 ? tower.pulseTimer / 0.2 : 0;
    const sx = spriteHeight * aspect * (1 - recoil * 0.14) * breath;
    const sy = spriteHeight * (1 + recoil * 0.24) * (2 - breath);
    towerSpriteRef.current.scale.set(sx, sy, 1);
    towerSpriteRef.current.position.y = spriteHeight * 0.52 + recoil * 0.14;
  });

  // Build T-Cell sector shape
  const sectorGeo = useMemo(() => {
    if (tower.type !== 'tcell') return null;
    const halfRad = degToRad((stats.sectorAngleDeg ?? 68) / 2);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.absarc(0, 0, stats.range, -halfRad, halfRad, false);
    shape.closePath();
    return new THREE.ShapeGeometry(shape, 20);
  }, [tower.type, stats.range, stats.sectorAngleDeg]);

  useEffect(() => {
    return () => {
      sectorGeo?.dispose();
    };
  }, [sectorGeo]);

  return (
    <group>
      {/* Range Visualization on Oxy Plane */}
      {tower.type === 'macrophage' && (
        <group position={[pos3D[0], 0.04, pos3D[2]]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[stats.range, 36]} />
            <meshBasicMaterial
              color={def.color}
              transparent
              opacity={isSelected ? 0.18 : academicMode ? 0.07 : 0.03}
              depthWrite={false}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[stats.range - 0.06, stats.range, 40]} />
            <meshBasicMaterial
              color={def.color}
              transparent
              opacity={isSelected ? 0.88 : academicMode ? 0.38 : 0.18}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {tower.type === 'tcell' && sectorGeo && (
        <mesh
          geometry={sectorGeo}
          position={[pos3D[0], 0.045, pos3D[2]]}
          rotation={[-Math.PI / 2, 0, aimRotY]}
        >
          <meshBasicMaterial
            color={def.color}
            transparent
            opacity={isSelected ? 0.24 : academicMode ? 0.1 : 0.05}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {tower.type === 'bcell' && bcellPoints && (
        <Line
          points={bcellPoints}
          color={def.color}
          lineWidth={isSelected ? 3.2 : 1.8}
          dashed
          dashSize={0.35}
          gapSize={0.22}
          transparent
          opacity={isSelected ? 0.95 : 0.55}
        />
      )}

      {/* 3D Tower PNG Sprite + Level Halo */}
      <group position={pos3D}>
        {/* Pedestal Ring (Level 1 / 2 / 3 Gold Glow) */}
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.42, 0.54, 24]} />
          <meshBasicMaterial
            color={tower.level === 3 ? '#facc15' : pedestalColor}
            transparent
            opacity={tower.level === 3 ? 0.95 : 0.65}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>

        {/* Selection Halo */}
        {isSelected && (
          <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.58, 0.68, 28]} />
            <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        )}

        {/* Toxin Debuff Ring */}
        {tower.toxinDebuffTimer > 0 && (
          <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.52, 0.6, 16]} />
            <meshBasicMaterial color="#10b981" side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        )}

        {/* Directional Aim Pointer for B-Cell / T-Cell */}
        {(tower.type === 'bcell' || tower.type === 'tcell') && (
          <group rotation={[0, aimRotY, 0]} position={[0, 0.07, 0]}>
            <mesh position={[0.62, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.11, 0.24, 6]} />
              <meshBasicMaterial color={def.color} toneMapped={false} />
            </mesh>
          </group>
        )}

        {/* Crisp Immune Cell PNG Sprite with breathing + fire recoil */}
        <sprite
          ref={towerSpriteRef}
          position={[0, spriteHeight * 0.52, 0]}
          scale={[spriteHeight * aspect, spriteHeight, 1]}
        >
          <spriteMaterial
            map={towerTex}
            color={tower.toxinDebuffTimer > 0 ? '#a7f3d0' : '#ffffff'}
            transparent
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      </group>
    </group>
  );
}

function PlacementPreview3D({
  type,
  pos,
  valid,
  hideHtmlOverlays,
}: {
  type: TowerType;
  pos: Vec2;
  valid: boolean;
  hideHtmlOverlays: boolean;
}) {
  const stats = getTowerStats(type, 1);
  const color = valid ? '#34d399' : '#fb7185';
  const pos3D = worldTo3D(pos, 0.05);
  const ghostTex = useMemo(() => getThreeSpriteTexture(type), [type]);
  const ghostAspect = SPRITE_ASPECT[type];

  const bcellPts = useMemo(() => {
    if (type !== 'bcell') return null;
    return sampleTrajectoryPoints(pos, 0, 0, stats.range, 20).map((p) =>
      worldTo3D(p, 0.08)
    );
  }, [type, pos, stats.range]);

  const sectorGeo = useMemo(() => {
    if (type !== 'tcell') return null;
    const halfRad = degToRad((stats.sectorAngleDeg ?? 68) / 2);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.absarc(0, 0, stats.range, -halfRad, halfRad, false);
    shape.closePath();
    return new THREE.ShapeGeometry(shape, 18);
  }, [type, stats.range, stats.sectorAngleDeg]);

  useEffect(() => {
    return () => {
      sectorGeo?.dispose();
    };
  }, [sectorGeo]);

  return (
    <group>
      {type === 'macrophage' && (
        <mesh position={pos3D} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[stats.range, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.22} depthWrite={false} />
        </mesh>
      )}
      {type === 'tcell' && sectorGeo && (
        <mesh geometry={sectorGeo} position={pos3D} rotation={[-Math.PI / 2, 0, 0]}>
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.24}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
      {type === 'bcell' && bcellPts && (
        <Line points={bcellPts} color={color} lineWidth={3} dashed dashSize={0.35} gapSize={0.2} />
      )}

      <sprite
        position={[pos3D[0], 0.72, pos3D[2]]}
        scale={[1.32 * ghostAspect, 1.32, 1]}
      >
        <spriteMaterial
          map={ghostTex}
          color={color}
          transparent
          opacity={0.72}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      {!hideHtmlOverlays && (
        <Html position={[pos3D[0], 0.95, pos3D[2]]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <span className={`coord-ghost ${valid ? 'is-valid' : 'is-invalid'}`}>
            ({pos.x.toFixed(1)}, {pos.y.toFixed(1)})
          </span>
        </Html>
      )}
    </group>
  );
}

function HeroMesh3D({
  hero,
  hideHtmlOverlays,
}: {
  hero: HeroState;
  hideHtmlOverlays: boolean;
}) {
  const idleTex = useMemo(() => getThreeSpriteTexture('hero_idle'), []);
  const moveTex = useMemo(() => getThreeSpriteTexture('hero_move'), []);
  const skillTex = useMemo(() => getThreeSpriteTexture('hero_skill'), []);
  const heroSpriteRef = useRef<THREE.Sprite>(null);

  const tex =
    hero.pose === 'move'
      ? moveTex
      : hero.pose === 'skill'
        ? skillTex
        : idleTex;
  const aspect =
    hero.pose === 'move'
      ? SPRITE_ASPECT.hero_move
      : hero.pose === 'skill'
        ? SPRITE_ASPECT.hero_skill
        : SPRITE_ASPECT.hero_idle;
  const spriteH = hero.pose === 'skill' ? 1.58 : 1.5;

  useFrame(({ clock }) => {
    if (!heroSpriteRef.current) return;
    const t = clock.getElapsedTime();
    if (hero.pose === 'move') {
      const hop = Math.abs(Math.sin(t * 11));
      heroSpriteRef.current.position.y = spriteH * 0.52 + hop * 0.22;
      heroSpriteRef.current.scale.set(
        spriteH * aspect * (1 + (1 - hop) * 0.1),
        spriteH * (0.94 + hop * 0.12),
        1
      );
    } else if (hero.pose === 'skill') {
      const burst = 1.14 + Math.sin(t * 24) * 0.08;
      heroSpriteRef.current.position.y = spriteH * 0.56 + 0.12;
      heroSpriteRef.current.scale.set(spriteH * aspect * burst, spriteH * burst, 1);
    } else {
      const breath = 1 + Math.sin(t * 3.6) * 0.035;
      heroSpriteRef.current.position.y = spriteH * 0.52;
      heroSpriteRef.current.scale.set(
        spriteH * aspect * (2 - breath),
        spriteH * breath,
        1
      );
    }
  });

  if (hero.respawnTimer > 0) return null;

  const hpRatio = Math.max(0, hero.hp / hero.maxHp);
  const pos3D = worldTo3D(hero.pos, 0);

  return (
    <group position={pos3D}>
      {/* Crimson Hero Aura Ring */}
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.48, hero.selected ? 0.68 : 0.6, 28]} />
        <meshBasicMaterial
          color={hero.selected ? '#ffffff' : '#f43f5e'}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Rally point dashed line when moving */}
      {hero.targetPos && (
        <Line
          points={[
            [0, 0.09, 0],
            [
              hero.targetPos.x - hero.pos.x,
              0.09,
              -(hero.targetPos.y - hero.pos.y),
            ],
          ]}
          color="#f43f5e"
          lineWidth={1.6}
          dashed
          dashSize={0.25}
          gapSize={0.2}
        />
      )}

      <sprite
        ref={heroSpriteRef}
        position={[0, spriteH * 0.52, 0]}
        scale={[spriteH * aspect, spriteH, 1]}
      >
        <spriteMaterial
          map={tex}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>

      {!hideHtmlOverlays && (
        <Html
          position={[0, 1.65, 0]}
          center
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="hero-overhead-wrap">
            <span className="hero-tag">T-CYTO</span>
            <div className="enemy-hp-3d" style={{ width: 42, height: 5 }}>
              <div
                className="enemy-hp-3d-fill"
                style={{
                  width: `${Math.round(hpRatio * 100)}%`,
                  backgroundColor: '#f43f5e',
                }}
              />
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

function AllyGuardMesh3D({
  ally,
  hideHtmlOverlays,
}: {
  ally: AllyBlocker;
  hideHtmlOverlays: boolean;
}) {
  const idleTex = useMemo(() => getThreeSpriteTexture('guard_idle'), []);
  const combatTex = useMemo(() => getThreeSpriteTexture('guard_combat'), []);
  const tex = ally.inCombat ? combatTex : idleTex;
  const aspect = ally.inCombat
    ? SPRITE_ASPECT.guard_combat
    : SPRITE_ASPECT.guard_idle;
  const hpRatio = Math.max(0, ally.hp / ally.maxHp);
  const pos3D = worldTo3D(ally.pos, 0);

  return (
    <group position={pos3D}>
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.3, 0.4, 20]} />
        <meshBasicMaterial
          color="#38bdf8"
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <sprite position={[0, 0.56, 0]} scale={[1.05 * aspect, 1.05, 1]}>
        <spriteMaterial
          map={tex}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      {!hideHtmlOverlays && (
        <Html
          position={[0, 1.18, 0]}
          center
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="enemy-hp-3d" style={{ width: 28 }}>
            <div
              className="enemy-hp-3d-fill"
              style={{
                width: `${Math.round(hpRatio * 100)}%`,
                backgroundColor: '#38bdf8',
              }}
            />
          </div>
        </Html>
      )}
    </group>
  );
}

function EnemyMesh3D({
  enemy,
  hideHtmlOverlays,
}: {
  enemy: Enemy;
  hideHtmlOverlays: boolean;
}) {
  const pos3D = worldTo3D(enemy.pos, 0);
  const spriteRef = useRef<THREE.Sprite>(null);
  const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
  const spriteTex = useMemo(() => getThreeSpriteTexture(enemy.type), [enemy.type]);

  const baseHeight =
    enemy.type === 'boss'
      ? 1.68
      : enemy.isClone
        ? 0.72
        : enemy.type === 'toxin'
          ? 1.08
          : 0.98;
  const aspect = SPRITE_ASPECT[enemy.type];

  const tintColor =
    enemy.hitFlashTimer > 0
      ? '#fef08a'
      : enemy.slowTimer > 0
        ? '#67e8f9'
        : '#ffffff';

  useFrame(({ clock }) => {
    if (!spriteRef.current) return;
    const t = clock.getElapsedTime();
    const walkFreq = enemy.type === 'boss' ? 5.2 : 8.5;
    const hop = Math.abs(Math.sin(t * walkFreq + enemy.pathDistance * 2.4));
    const hitPunch = enemy.hitFlashTimer > 0 ? 1.2 : 1.0;
    const squashX = (1 + (1 - hop) * 0.12) * hitPunch;
    const stretchY = (0.92 + hop * 0.16) * hitPunch;
    spriteRef.current.position.y =
      (enemy.type === 'boss' ? 0.85 : 0.54) + hop * (enemy.type === 'boss' ? 0.12 : 0.16);
    spriteRef.current.scale.set(
      baseHeight * aspect * squashX,
      baseHeight * stretchY,
      1
    );
  });

  return (
    <group position={pos3D}>
      {/* Boss menacing crimson aura ring */}
      {enemy.type === 'boss' && (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.78, 0.96, 32]} />
          <meshBasicMaterial
            color="#ef4444"
            transparent
            opacity={0.72}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      )}
      {/* Ground contact shadow disc */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[enemy.radius * 0.95, 16]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.45} depthWrite={false} />
      </mesh>

      {/* Toxin Aura Ring */}
      {enemy.type === 'toxin' && enemy.opsonizedTimer <= 0 && (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.78, 1.9, 28]} />
          <meshBasicMaterial
            color="#10b981"
            transparent
            opacity={0.45}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Opsonized Antibody Halo */}
      {enemy.opsonizedTimer > 0 && (
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[enemy.radius * 1.25, enemy.radius * 1.5, 20]} />
          <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      )}

      {/* Neon PNG Sprite */}
      <sprite
        ref={spriteRef}
        position={[0, enemy.type === 'boss' ? 0.85 : 0.56, 0]}
        scale={[baseHeight * aspect, baseHeight, 1]}
      >
        <spriteMaterial
          map={spriteTex}
          color={tintColor}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>

      {/* Compact Overhead HP Bar */}
      {!hideHtmlOverlays && (
        <Html
          position={[0, enemy.type === 'boss' ? 1.85 : 1.2, 0]}
          center
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className={`enemy-hp-3d ${enemy.type === 'boss' ? 'is-boss' : ''}`}>
            <div
              className="enemy-hp-3d-fill"
              style={{
                width: `${Math.round(hpRatio * 100)}%`,
                backgroundColor: hpRatio > 0.45 ? '#4ade80' : '#fb7185',
              }}
            />
          </div>
        </Html>
      )}
    </group>
  );
}
