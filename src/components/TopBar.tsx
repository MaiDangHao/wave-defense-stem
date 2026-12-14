import { getWaveDefinition } from '../game/engine';
import type { GameMode, GamePhase } from '../game/types';
import { LOGO_PATH } from '../scene/spriteTextures';
import { useAuthStore } from '../store/authStore';
import type { GraphicsQuality } from '../store/settingsStore';
import { toggleFullscreenLandscape } from '../utils/fullscreenLandscape';

interface TopBarProps {
  mode: GameMode;
  phase: GamePhase;
  waveIndex: number;
  totalWaves: number | null;
  atp: number;
  hp: number;
  maxHp: number;
  speedMultiplier: 1 | 2;
  paused: boolean;
  academicMode: boolean;
  graphicsQuality: GraphicsQuality;
  soundMuted: boolean;
  quizUsedThisWave: boolean;
  remainingEnemies: number;
  onBackHome: () => void;
  onBackToModes: () => void;
  onStartWave: () => void;
  onToggleSpeed: () => void;
  onTogglePause: () => void;
  onToggleAcademic: () => void;
  onToggleGraphics: () => void;
  onToggleSound: () => void;
  onOpenQuiz: () => void;
  onOpenCompendium: () => void;
  onOpenSettings: () => void;
  onRestart: () => void;
}

export function TopBar({
  mode,
  phase,
  waveIndex,
  totalWaves,
  atp,
  hp,
  maxHp,
  speedMultiplier,
  paused,
  academicMode,
  graphicsQuality,
  soundMuted,
  quizUsedThisWave,
  remainingEnemies,
  onBackHome,
  onBackToModes,
  onStartWave,
  onToggleSpeed,
  onTogglePause,
  onToggleAcademic,
  onToggleGraphics,
  onToggleSound,
  onOpenQuiz,
  onOpenCompendium,
  onOpenSettings,
  onRestart,
}: TopBarProps) {
  const displayWave = totalWaves !== null ? Math.min(waveIndex + 1, totalWaves) : waveIndex + 1;
  const currentWaveDef = getWaveDefinition(mode, waveIndex);
  const user = useAuthStore((s) => s.user);

  return (
    <header className="top-bar">
      <div className="top-bar-brand">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onBackToModes}
          title="Quay về Cổng Chế Độ"
        >
          ← Menu
        </button>
        <button
          type="button"
          className="logo-home-btn"
          onClick={onBackHome}
          title="Về Trang chủ"
        >
          <img
            src={LOGO_PATH}
            alt="Thành Trì Tri Thức 3D"
            className="brand-logo-img"
          />
        </button>
        <div>
          <h1 className="brand-title">Thành Trì Tri Thức 3D</h1>
          <p className="brand-sub">
            {mode === 'campaign'
              ? 'Chiến Dịch STEM'
              : mode === 'endless'
                ? 'Chế Độ Vô Tận'
                : 'Thử Thách Boss Rush'}
            {user ? ` · ${user.displayName}` : ''}
          </p>
        </div>
      </div>

      <div className="top-bar-stats">
        <div className="stat-pill stat-wave">
          <span className="stat-label">Đợt</span>
          <span className="stat-value">
            {displayWave} / {totalWaves ?? '∞'}
          </span>
        </div>

        <div className={`stat-pill stat-hp ${hp <= 6 ? 'stat-danger' : ''}`}>
          <span className="stat-label">Thành Trì</span>
          <span className="stat-value">
            {hp} / {maxHp} HP
          </span>
        </div>

        <div className="stat-pill stat-atp">
          <span className="stat-label">Năng lượng</span>
          <span className="stat-value">{atp} ATP</span>
        </div>

        {phase === 'WAVE' && (
          <div className="stat-pill stat-enemies">
            <span className="stat-label">Mầm bệnh</span>
            <span className="stat-value">{remainingEnemies}</span>
          </div>
        )}
      </div>

      <div className="top-bar-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onToggleGraphics}
          title="Chuyển chất lượng đồ họa 3D"
        >
          {graphicsQuality === 'high' ? '✦ Cao' : '⚡ Mượt'}
        </button>

        <button
          type="button"
          className={`btn btn-toggle ${academicMode ? 'btn-academic-on' : ''}`}
          onClick={onToggleAcademic}
          title="Bật/tắt lưới công thức toán học và đường khoảng cách"
        >
          {academicMode ? 'Oxy: BẬT' : 'Oxy: TẮT'}
        </button>

        {phase === 'PREP' && (
          <>
            <button
              type="button"
              className="btn btn-quiz"
              disabled={quizUsedThisWave}
              onClick={onOpenQuiz}
              title={
                quizUsedThisWave
                  ? 'Bạn đã làm Quiz trong đợt này'
                  : 'Trả lời câu hỏi Sinh–Toán nhận +45 ATP'
              }
            >
              {quizUsedThisWave ? '✓ Đã Quiz' : 'Quiz +45 ATP'}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onStartWave}
              title={currentWaveDef.subtitle}
            >
              ▶ Bắt đầu Wave {displayWave}
            </button>
          </>
        )}

        {phase === 'WAVE' && (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onToggleSpeed}
            >
              {speedMultiplier}x
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onTogglePause}
            >
              {paused ? '▶ Tiếp tục' : '⏸ Dừng'}
            </button>
          </>
        )}

        <button
          type="button"
          className="btn btn-ghost"
          onClick={onToggleSound}
          title={soundMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
        >
          {soundMuted ? '🔇' : '🔊'}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onOpenCompendium}
          title="Mở Sổ tay Tri Thức"
        >
          ?
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onOpenSettings}
          title="Cài đặt Đồ họa & Sân đấu 3D"
        >
          ⚙
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => void toggleFullscreenLandscape()}
          title="Toàn màn hình & Xoay ngang (Fullscreen)"
        >
          ⛶
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onRestart}
          title="Chơi lại màn này"
        >
          ↺
        </button>
      </div>
    </header>
  );
}
