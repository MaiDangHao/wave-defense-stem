import { Html, Line } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { memo, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ARENA_SKINS, type ArenaSkinId } from '../data/arenaSkins';
import {
  getMapById,
  getPathMetrics,
  samplePathPosition,
  type MapId,
} from '../data/map';
import { dist } from '../game/math';
import type { Vec2 } from '../game/types';
import { getArenaFloorTexture } from './arenaFloorTexture';
import { threeToWorld, worldTo3D } from './coord3d';
import { SPRITE_ASPECT, getThreeSpriteTexture } from './spriteTextures';

const SUGGESTED_BUILD_PADS: Record<MapId, Vec2[]> = {
  bloodstream: [
    { x: -3.5, y: 1.5 },
    { x: -3.5, y: -1.5 },
    { x: 1.5, y: 1.5 },
    { x: 3.5, y: -1.5 },
    { x: 6.5, y: 0.5 },
  ],
  lymph_junction: [
    { x: 0, y: 0 },
    { x: -3.5, y: 2.5 },
    { x: 1.5, y: 2.5 },
    { x: 1.5, y: -2.5 },
    { x: 5.5, y: 1.5 },
  ],
  toxic_marsh: [
    { x: 4.5, y: -2.5 },
    { x: -4.5, y: 0.5 },
    { x: 4.5, y: 0.5 },
    { x: 0, y: 0.5 },
    { x: 4.5, y: 3.5 },
  ],
};

interface BioLabArena3DProps {
  mapId: MapId;
  arenaSkin: ArenaSkinId;
  academicMode: boolean;
  hideHtmlOverlays: boolean;
  hp: number;
  maxHp: number;
  onHoverWorld: (pt: Vec2 | null) => void;
  onClickWorld: (pt: Vec2) => void;
}

export const BioLabArena3D = memo(function BioLabArena3D({
  mapId,
  arenaSkin,
  academicMode,
  hideHtmlOverlays,
  hp,
  maxHp,
  onHoverWorld,
  onClickWorld,
}: BioLabArena3DProps) {
  const skin = ARENA_SKINS[arenaSkin];
  const activeMap = getMapById(mapId);
  const pathMetrics = getPathMetrics(mapId);

  const fortRingRef = useRef<THREE.Mesh>(null);
  const spawnRingRef = useRef<THREE.Mesh>(null);
  const flowOrbsRef = useRef<THREE.InstancedMesh>(null);
  const orbDummy = useMemo(() => new THREE.Object3D(), []);

  const floorTexture = useMemo(
    () => getArenaFloorTexture(mapId, arenaSkin, academicMode),
    [mapId, arenaSkin, academicMode]
  );

  // Path segments in 3D
  const pathSegments = useMemo(() => {
    const segs: Array<{
      mid: [number, number, number];
      length: number;
      rotY: number;
    }> = [];
    const wps = activeMap.waypoints;
    for (let i = 0; i < wps.length - 1; i++) {
      const a = wps[i];
      const b = wps[i + 1];
      const len = dist(a, b);
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      segs.push({
        mid: worldTo3D({ x: midX, y: midY }, 0.03),
        length: len,
        rotY: angle,
      });
    }
    return segs;
  }, [activeMap.waypoints]);

  const pathLinePoints = useMemo(
    () => activeMap.waypoints.map((w) => worldTo3D(w, 0.07)),
    [activeMap.waypoints]
  );

  // Procedural Erlenmeyer Flask geometry
  const { flaskGlassGeo, flaskLiquidGeo } = useMemo(() => {
    const outerPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.95, 0.0),
      new THREE.Vector2(1.0, 0.12),
      new THREE.Vector2(0.38, 1.4),
      new THREE.Vector2(0.34, 2.05),
      new THREE.Vector2(0.42, 2.18),
      new THREE.Vector2(0.31, 2.18),
    ];
    const liquidPts = [
      new THREE.Vector2(0.0, 0.08),
      new THREE.Vector2(0.86, 0.08),
      new THREE.Vector2(0.88, 0.15),
      new THREE.Vector2(0.56, 0.85),
      new THREE.Vector2(0.0, 0.85),
    ];
    return {
      flaskGlassGeo: new THREE.LatheGeometry(outerPts, 24),
      flaskLiquidGeo: new THREE.LatheGeometry(liquidPts, 20),
    };
  }, []);

  useEffect(() => {
    return () => {
      flaskGlassGeo.dispose();
      flaskLiquidGeo.dispose();
    };
  }, [flaskGlassGeo, flaskLiquidGeo]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (fortRingRef.current) {
      fortRingRef.current.rotation.z = t * 0.65;
    }
    if (spawnRingRef.current) {
      spawnRingRef.current.rotation.z = -t * 1.1;
      const s = 1 + 0.08 * Math.sin(t * 3.5);
      spawnRingRef.current.scale.set(s, s, 1);
    }
    const orbs = flowOrbsRef.current;
    if (orbs) {
      const count = 16;
      const total = pathMetrics.totalLength;
      for (let i = 0; i < count; i++) {
        const d = ((i / count) * total + t * 2.2) % total;
        const wp = samplePathPosition(d, mapId);
        const [ox, , oz] = worldTo3D(wp, 0);
        orbDummy.position.set(ox, 0.1, oz);
        const sc = 0.085 + 0.03 * Math.sin(t * 5 + i);
        orbDummy.scale.set(sc, sc, sc);
        orbDummy.updateMatrix();
        orbs.setMatrixAt(i, orbDummy.matrix);
      }
      orbs.instanceMatrix.needsUpdate = true;
    }
  });

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverWorld(threeToWorld(e.point.x, e.point.z));
  };

  const handlePointerOut = () => {
    onHoverWorld(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onClickWorld(threeToWorld(e.point.x, e.point.z));
  };

  const hpRatio = Math.max(0, hp / maxHp);
  const fortPos3D = worldTo3D(activeMap.fortressPos, 0);
  const spawnPos3D = worldTo3D(activeMap.spawnPos, 0);
  const fortressTex = useMemo(() => getThreeSpriteTexture('fortress'), []);
  const buildPads = SUGGESTED_BUILD_PADS[mapId] ?? SUGGESTED_BUILD_PADS.bloodstream;

  return (
    <group>
      {/* 3-Point Studio Lighting Rig */}
      <hemisphereLight args={[skin.hemiSky, skin.hemiGround, 0.9]} />
      <directionalLight
        position={[9, 18, 10]}
        intensity={1.35}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={4}
        shadow-camera-far={36}
        shadow-bias={-0.0005}
      />
      <directionalLight
        position={[-10, 8, -11]}
        intensity={0.75}
        color={activeMap.accentColor}
      />

      {/* Lab Desk Backdrop */}
      <mesh position={[0, -0.56, 0]} receiveShadow>
        <boxGeometry args={[44, 0.4, 32]} />
        <meshStandardMaterial color={skin.deskColor} roughness={0.88} metalness={0.15} />
      </mesh>

      {/* Main Armored Arena Deck Base */}
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <boxGeometry args={[21.2, 0.42, 13.2]} />
        <meshStandardMaterial color={skin.frameColor} roughness={0.45} metalness={0.62} />
      </mesh>

      {/* Textured Holographic Oxy Game Floor (20x12) */}
      <mesh
        position={[0, 0.0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <planeGeometry args={[20, 12]} />
        <meshStandardMaterial
          map={floorTexture}
          roughness={0.58}
          metalness={0.18}
        />
      </mesh>

      {/* Glowing Neon LED Trim Rails around Perimeter */}
      <mesh position={[0, 0.04, -6.22]}>
        <boxGeometry args={[20.5, 0.08, 0.14]} />
        <meshStandardMaterial
          color={activeMap.accentColor}
          emissive={activeMap.accentColor}
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0.04, 6.22]}>
        <boxGeometry args={[20.5, 0.08, 0.14]} />
        <meshStandardMaterial
          color={activeMap.accentColor}
          emissive={activeMap.accentColor}
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[-10.22, 0.04, 0]}>
        <boxGeometry args={[0.14, 0.08, 12.5]} />
        <meshStandardMaterial
          color={activeMap.accentColor}
          emissive={activeMap.accentColor}
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[10.22, 0.04, 0]}>
        <boxGeometry args={[0.14, 0.08, 12.5]} />
        <meshStandardMaterial
          color={activeMap.accentColor}
          emissive={activeMap.accentColor}
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>

      {/* 4 Corner Energy Pylons (Tactical Diorama Frame) */}
      {(
        [
          [-10.4, -6.4, '#22c55e'],
          [10.4, -6.4, '#38bdf8'],
          [-10.4, 6.4, '#a855f7'],
          [10.4, 6.4, '#f59e0b'],
        ] as const
      ).map(([px, pz, col], idx) => (
        <group key={idx} position={[px, 0, pz]}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.38, 0.65, 6]} />
            <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <octahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Axis Arrow Cones (+Ox and +Oy) */}
      {academicMode && (
        <>
          <mesh position={[9.78, 0.06, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.18, 0.44, 8]} />
            <meshBasicMaterial color={skin.axisColor} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.06, -5.78]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.18, 0.44, 8]} />
            <meshBasicMaterial color={skin.axisColor} toneMapped={false} />
          </mesh>
        </>
      )}

      {/* Tactical Build Pad Sockets (Kingdom Rush style visual cues) */}
      {buildPads.map((pad, idx) => {
        const p3d = worldTo3D(pad, 0.018);
        return (
          <group key={`pad_${idx}`} position={p3d}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.42, 0.52, 6]} />
              <meshBasicMaterial
                color={activeMap.accentColor}
                transparent
                opacity={0.35}
                depthWrite={false}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.41, 6]} />
              <meshBasicMaterial
                color="#0f172a"
                transparent
                opacity={0.45}
                depthWrite={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* 3D Zone-Themed Path with Curbs & Smooth Corner Junctions */}
      {pathSegments.map((seg, idx) => (
        <group key={idx} position={seg.mid} rotation={[0, seg.rotY, 0]}>
          {/* Outer raised stone/bio curb */}
          <mesh receiveShadow>
            <boxGeometry args={[seg.length, 0.06, 0.96]} />
            <meshStandardMaterial
              color={activeMap.pathOuterColor}
              roughness={0.48}
              metalness={0.28}
            />
          </mesh>
          {/* Glowing inner lane */}
          <mesh position={[0, 0.032, 0]}>
            <boxGeometry args={[seg.length, 0.014, 0.58]} />
            <meshStandardMaterial
              color={activeMap.pathInnerColor}
              emissive={activeMap.pathInnerColor}
              emissiveIntensity={0.55}
              roughness={0.32}
            />
          </mesh>
        </group>
      ))}

      {/* Smooth Circular Junction Nodes at Every Corner Waypoint */}
      {activeMap.waypoints.slice(1, -1).map((wp, idx) => {
        const p3d = worldTo3D(wp, 0.03);
        return (
          <group key={`junc_${idx}`} position={p3d}>
            <mesh receiveShadow>
              <cylinderGeometry args={[0.5, 0.54, 0.065, 20]} />
              <meshStandardMaterial
                color={activeMap.pathOuterColor}
                roughness={0.45}
                metalness={0.3}
              />
            </mesh>
            <mesh position={[0, 0.035, 0]}>
              <cylinderGeometry args={[0.31, 0.31, 0.015, 20]} />
              <meshStandardMaterial
                color={activeMap.pathInnerColor}
                emissive={activeMap.pathInnerColor}
                emissiveIntensity={0.65}
              />
            </mesh>
          </group>
        );
      })}

      <Line
        points={pathLinePoints}
        color={activeMap.orbColor}
        lineWidth={1.6}
        dashed
        dashSize={0.42}
        gapSize={0.34}
        transparent
        opacity={0.8}
      />

      {/* Animated Glowing Energy Flow Orbs along Path */}
      <instancedMesh ref={flowOrbsRef} args={[undefined, undefined, 16]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color={activeMap.orbColor} toneMapped={false} />
      </instancedMesh>

      {/* Waypoint Coordinate Badges in Academic Mode */}
      {academicMode &&
        !hideHtmlOverlays &&
        activeMap.waypoints.slice(1, -1).map((wp, idx) => (
          <Html
            key={idx}
            position={worldTo3D(wp, 0.35)}
            center
            zIndexRange={[10, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <span className="wp-tag">
              ({wp.x}, {wp.y})
            </span>
          </Html>
        ))}

      {/* Spawn Portal */}
      <group position={[spawnPos3D[0], 0.09, spawnPos3D[2]]}>
        <mesh ref={spawnRingRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.38, 0.6, 24]} />
          <meshBasicMaterial color="#fb7185" side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        {!hideHtmlOverlays && (
          <Html position={[0.85, 0.55, -0.3]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
            <span className="portal-tag portal-spawn">NGÕ XÂM NHẬP</span>
          </Html>
        )}
      </group>

      {/* Fortress Citadel Core (PNG Sprite + Armored Pedestal) */}
      <group position={[fortPos3D[0], 0, fortPos3D[2]]}>
        <mesh position={[0, 0.1, 0]} receiveShadow>
          <cylinderGeometry args={[0.74, 0.88, 0.2, 6]} />
          <meshStandardMaterial
            color="#082f49"
            emissive={hpRatio > 0.35 ? '#0284c7' : '#e11d48'}
            emissiveIntensity={0.6}
            roughness={0.3}
            metalness={0.7}
          />
        </mesh>
        <sprite position={[0, 1.05, 0]} scale={[2.05 * SPRITE_ASPECT.fortress, 2.05, 1]}>
          <spriteMaterial
            map={fortressTex}
            color={hpRatio > 0.35 ? '#ffffff' : '#fda4af'}
            transparent
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
        <mesh ref={fortRingRef} position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.9, 1.04, 6]} />
          <meshBasicMaterial
            color={hpRatio > 0.35 ? '#34d399' : '#fb7185'}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
        {!hideHtmlOverlays && (
          <Html position={[0, 1.9, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
            <span className="portal-tag portal-fortress">THÀNH TRÌ · {hp} HP</span>
          </Html>
        )}
      </group>

      {/* Decorative Procedural Erlenmeyer Flasks on Desk Corners */}
      <group position={[-12.2, -0.36, -4.8]} scale={0.92}>
        <mesh geometry={flaskLiquidGeo}>
          <meshStandardMaterial
            color={skin.flaskColorLeft}
            emissive={skin.flaskColorLeft}
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </mesh>
        <mesh geometry={flaskGlassGeo} castShadow>
          <meshStandardMaterial
            color="#e2e8f0"
            transparent
            opacity={0.26}
            roughness={0.12}
            metalness={0.1}
          />
        </mesh>
      </group>

      <group position={[12.2, -0.36, -4.8]} scale={0.92}>
        <mesh geometry={flaskLiquidGeo}>
          <meshStandardMaterial
            color={skin.flaskColorRight}
            emissive={skin.flaskColorRight}
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </mesh>
        <mesh geometry={flaskGlassGeo} castShadow>
          <meshStandardMaterial
            color="#e2e8f0"
            transparent
            opacity={0.26}
            roughness={0.12}
            metalness={0.1}
          />
        </mesh>
      </group>
    </group>
  );
});
