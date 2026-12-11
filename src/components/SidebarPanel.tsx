import {
  ENEMY_DEFINITIONS,
  MEMORY_THRESHOLDS,
  getMemoryDamageBonus,
} from '../data/enemies';
import {
  TOWER_DEFINITIONS,
  TOWER_ORDER,
  getTowerStats,
} from '../data/towers';
import { getWaveDefinition } from '../game/engine';
import { formatTowerFormula } from '../game/math';
import { SPRITE_PATHS } from '../scene/spriteTextures';
import type {
  GameMode,
  GamePhase,
  ImmuneMemoryState,
  MemoryCategory,
  Tower,
  TowerType,
} from '../game/types';

interface SidebarPanelProps {
  mode: GameMode;
  phase: GamePhase;
  waveIndex: number;
  atp: number;
  hp: number;
  maxHp: number;
  repairCost: number;
  academicMode: boolean;
  placingTowerType: TowerType | null;
  selectedTower: Tower | null;
  memory: ImmuneMemoryState;
  onSelectPlaceTower: (type: TowerType | null) => void;
  onChangeAim: (towerId: string, angleDeg: number) => void;
  onChangeCurvature: (towerId: string, curvature: number) => void;
  onUpgradeTower: (towerId: string) => void;
  onSellTower: (towerId: string) => void;
  onRepairFortress: () => void;
}

const MEMORY_CATEGORIES: MemoryCategory[] = ['bacteria', 'virus', 'toxin'];

export function SidebarPanel({
  mode,
  phase,
  waveIndex,
  atp,
  hp,
  maxHp,
  repairCost,
  academicMode,
  placingTowerType,
  selectedTower,
  memory,
  onSelectPlaceTower,
  onChangeAim,
  onChangeCurvature,
  onUpgradeTower,
  onSellTower,
  onRepairFortress,
}: SidebarPanelProps) {
  const nextWave = getWaveDefinition(mode, waveIndex);

  // Aggregate Wave Scout counts
  const scoutCounts: Record<'bacteria' | 'virus' | 'toxin' | 'boss', number> = {
    bacteria: 0,
    virus: 0,
    toxin: 0,
    boss: 0,
  };
  if (nextWave) {
    for (const g of nextWave.groups) {
      scoutCounts[g.enemyType] += g.count;
    }
  }
  const scoutEntries = (['bacteria', 'virus', 'toxin', 'boss'] as const).filter(
    (k) => scoutCounts[k] > 0
  );

  return (
    <aside className="sidebar">
      {/* Wave Scout & Preview Banner */}
      {phase === 'PREP' && nextWave && (
        <section className="panel-card wave-brief">
          <div className="panel-title-row">
            <span className="badge-prep">🔭 TRINH SÁT WAVE</span>
            <span className="wave-brief-num">Wave {nextWave.waveNumber}</span>
          </div>
          <h2 className="wave-brief-title">{nextWave.title}</h2>
          <p className="wave-brief-sub">{nextWave.subtitle}</p>
          {scoutEntries.length > 0 && (
            <div className="scout-chips">
              {scoutEntries.map((type) => {
                const def = ENEMY_DEFINITIONS[type];
                return (
                  <span
                    key={type}
                    className="scout-chip"
                    style={{ borderColor: `${def.color}66` }}
                    title={`Khắc chế bởi ${TOWER_DEFINITIONS[def.counteredBy].name}`}
                  >
                    <img
                      src={SPRITE_PATHS[type]}
                      alt={def.name}
                      className="scout-chip-icon"
                    />
                    <span style={{ color: def.accentColor }}>{def.name}</span>
                    <strong>×{scoutCounts[type]}</strong>
                  </span>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Fortress Repair Action (when damaged) */}
      {(phase === 'PREP' || phase === 'WAVE') && hp < maxHp && (
        <section className="panel-card repair-card">
          <div className="panel-title-row" style={{ marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#4ade80' }}>
              🏰 Sửa Chữa Thành Trì ({hp}/{maxHp} HP)
            </span>
          </div>
          <button
            type="button"
            className="btn btn-upgrade"
            style={{ width: '100%' }}
            disabled={atp < repairCost}
            onClick={onRepairFortress}
          >
            🔧 Hồi +3 HP Thành Trì ({repairCost} ATP)
          </button>
        </section>
      )}

      {/* Tower Shop */}
      <section className="panel-card">
        <div className="panel-title-row">
          <h3 className="panel-heading">Đặt Tế Bào Miễn Dịch</h3>
          {placingTowerType && (
            <button
              type="button"
              className="btn-link"
              onClick={() => onSelectPlaceTower(null)}
            >
              Hủy đặt
            </button>
          )}
        </div>

        <div className="tower-list">
          {TOWER_ORDER.map((type) => {
            const def = TOWER_DEFINITIONS[type];
            const cost = def.levels[0].cost;
            const isSelected = placingTowerType === type;
            const canAfford = atp >= cost;

            return (
              <button
                key={type}
                type="button"
                className={`tower-card ${isSelected ? 'is-active' : ''} ${!canAfford ? 'is-disabled' : ''}`}
                onClick={() => onSelectPlaceTower(isSelected ? null : type)}
                disabled={!canAfford && !isSelected}
              >
                <div className="tower-card-top">
                  <img
                    src={SPRITE_PATHS[type]}
                    alt={def.name}
                    className="shop-tower-thumb"
                  />
                  <span className="tower-name">{def.name}</span>
                  <span className="tower-cost">{cost} ATP</span>
                </div>
                <div className="tower-meta">
                  <span className="tower-math">{def.mathMechanism}</span>
                  <span className="tower-counter">
                    Khắc: <strong>{ENEMY_DEFINITIONS[def.strongAgainst].name}</strong>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Tower Inspector */}
      {selectedTower && (
        <section className="panel-card inspector-card">
          <TowerInspector
            tower={selectedTower}
            atp={atp}
            onChangeAim={onChangeAim}
            onChangeCurvature={onChangeCurvature}
            onUpgradeTower={onUpgradeTower}
            onSellTower={onSellTower}
          />
        </section>
      )}

      {/* Immune Memory */}
      <section className="panel-card">
        <h3 className="panel-heading">Trí Nhớ Miễn Dịch</h3>
        <div className="memory-list">
          {MEMORY_CATEGORIES.map((cat) => {
            const entry = memory[cat];
            const def = ENEMY_DEFINITIONS[cat];
            const nextThreshold =
              entry.tier === 0
                ? MEMORY_THRESHOLDS[0]
                : entry.tier === 1
                  ? MEMORY_THRESHOLDS[1]
                  : MEMORY_THRESHOLDS[2];
            const pct = Math.min(100, Math.round((entry.kills / nextThreshold) * 100));
            const bonusPct = Math.round(getMemoryDamageBonus(entry.tier) * 100);

            return (
              <div key={cat} className="memory-item">
                <div className="memory-row">
                  <span className="memory-name" style={{ color: def.accentColor }}>
                    {def.name}
                  </span>
                  <span className="memory-tier">
                    Cấp {entry.tier}/3 {bonusPct > 0 ? `(+${bonusPct}% ST)` : ''}
                  </span>
                </div>
                <div className="memory-bar-bg">
                  <div
                    className="memory-bar-fill"
                    style={{ width: `${pct}%`, backgroundColor: def.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Academic Counter Cheat-Sheet */}
      {academicMode && (
        <section className="panel-card">
          <h3 className="panel-heading">Bảng Khắc Chế Nhanh</h3>
          <ul className="counter-guide">
            <li>
              <span className="dot" style={{ background: '#22c55e' }} />
              <strong>Đại thực bào</strong> (Hình tròn) → khắc <strong>Vi khuẩn</strong>
            </li>
            <li>
              <span className="dot" style={{ background: '#38bdf8' }} />
              <strong>Tế bào B</strong> (Hàm số) → khắc <strong>Độc tố</strong> + gắn cờ
            </li>
            <li>
              <span className="dot" style={{ background: '#f59e0b' }} />
              <strong>Tế bào T</strong> (Hình quạt) → khắc <strong>Virus</strong>
            </li>
          </ul>
        </section>
      )}
    </aside>
  );
}

interface TowerInspectorProps {
  tower: Tower;
  atp: number;
  onChangeAim: (towerId: string, angleDeg: number) => void;
  onChangeCurvature: (towerId: string, curvature: number) => void;
  onUpgradeTower: (towerId: string) => void;
  onSellTower: (towerId: string) => void;
}

function TowerInspector({
  tower,
  atp,
  onChangeAim,
  onChangeCurvature,
  onUpgradeTower,
  onSellTower,
}: TowerInspectorProps) {
  const def = TOWER_DEFINITIONS[tower.type];
  const stats = getTowerStats(tower.type, tower.level);
  const nextStats =
    tower.level < 3
      ? getTowerStats(tower.type, (tower.level + 1) as 2 | 3)
      : null;
  const refund = Math.round(tower.totalInvestedAtp * 0.7);
  const formula = formatTowerFormula(tower, stats.range, stats.sectorAngleDeg);

  return (
    <>
      <div className="panel-title-row">
        <h3 className="panel-heading" style={{ color: def.accentColor }}>
          {def.name} · Lv.{tower.level}
        </h3>
        <span className="coord-chip">
          ({tower.pos.x.toFixed(1)}, {tower.pos.y.toFixed(1)})
        </span>
      </div>

      <div className="formula-box">{formula}</div>

      <div className="inspector-stats">
        <div>
          <span>Sát thương</span>
          <strong>{stats.damage}</strong>
        </div>
        <div>
          <span>Tốc bắn</span>
          <strong>{stats.fireRate.toFixed(2)}/s</strong>
        </div>
        <div>
          <span>Tầm phủ</span>
          <strong>{stats.range.toFixed(1)}</strong>
        </div>
        <div>
          <span>Hạ gục</span>
          <strong>{tower.kills}</strong>
        </div>
      </div>

      {(tower.type === 'bcell' || tower.type === 'tcell') && (
        <div className="slider-group">
          <div className="slider-label-row">
            <label htmlFor="aim-slider">Góc hướng α</label>
            <span className="mono-val">{Math.round(tower.aimAngleDeg)}°</span>
          </div>
          <input
            id="aim-slider"
            type="range"
            min={-180}
            max={180}
            step={5}
            value={Math.round(tower.aimAngleDeg)}
            onChange={(e) => onChangeAim(tower.id, Number(e.target.value))}
          />
        </div>
      )}

      {tower.type === 'bcell' && (
        <div className="slider-group">
          <div className="slider-label-row">
            <label htmlFor="curve-slider">Độ cong Parabol k</label>
            <span className="mono-val">{tower.curvature.toFixed(2)}</span>
          </div>
          <input
            id="curve-slider"
            type="range"
            min={-0.25}
            max={0.25}
            step={0.025}
            value={tower.curvature}
            onChange={(e) => onChangeCurvature(tower.id, Number(e.target.value))}
          />
        </div>
      )}

      <div className="inspector-actions">
        {nextStats ? (
          <button
            type="button"
            className="btn btn-upgrade"
            disabled={atp < nextStats.cost}
            onClick={() => onUpgradeTower(tower.id)}
          >
            Nâng Lv.{tower.level + 1} ({nextStats.cost} ATP)
          </button>
        ) : (
          <span className="max-level-tag">Đã đạt cấp tối đa</span>
        )}

        <button
          type="button"
          className="btn btn-sell"
          onClick={() => onSellTower(tower.id)}
        >
          Thu hồi (+{refund})
        </button>
      </div>
    </>
  );
}
