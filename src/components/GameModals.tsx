import { WAVE_KNOWLEDGE } from '../data/knowledge';
import { computeStarRating, getWaveDefinition } from '../game/engine';
import type { GameMode, GameStats, ImmuneMemoryState } from '../game/types';
import { getRankTier } from '../network/onlineApi';

interface WaveSummaryModalProps {
  mode: GameMode;
  waveNumber: number;
  totalWaves: number | null;
  onContinue: () => void;
}

export function WaveSummaryModal({
  mode,
  waveNumber,
  totalWaves,
  onContinue,
}: WaveSummaryModalProps) {
  const card = WAVE_KNOWLEDGE[Math.min(waveNumber, 6)] ?? WAVE_KNOWLEDGE[6];
  const waveDef = getWaveDefinition(mode, waveNumber - 1);
  const isFinal = totalWaves !== null && waveNumber >= totalWaves;

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="panel-title-row">
          <span className="badge-success">HOÀN THÀNH WAVE {waveNumber}</span>
          <span className="bonus-chip">+{waveDef.clearBonusAtp} ATP thưởng</span>
        </div>
        <h2 className="modal-title">{waveDef.title}</h2>

        <div className="knowledge-grid">
          <div className="knowledge-box bio-box">
            <span className="k-tag">SINH HỌC · {card.biologyTitle}</span>
            <p>{card.biologyInsight}</p>
          </div>
          <div className="knowledge-box math-box">
            <span className="k-tag">TOÁN HỌC · {card.mathTitle}</span>
            <p>{card.mathInsight}</p>
          </div>
        </div>

        <p className="tip-banner">💡 {card.tipForNext}</p>

        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={onContinue}
        >
          {isFinal ? 'Xem tổng kết chiến thắng' : `Chuẩn bị cho Wave ${waveNumber + 1}`}
        </button>
      </div>
    </div>
  );
}

interface EndGameModalProps {
  victory: boolean;
  mode: GameMode;
  hp: number;
  maxHp: number;
  waveReached: number;
  matchScore: number;
  stats: GameStats;
  memory: ImmuneMemoryState;
  onRestart: () => void;
  onBackToModes: () => void;
  onOpenLeaderboard: () => void;
}

export function EndGameModal({
  victory,
  mode,
  hp,
  maxHp,
  waveReached,
  matchScore,
  stats,
  memory,
  onRestart,
  onBackToModes,
  onOpenLeaderboard,
}: EndGameModalProps) {
  const stars = victory ? computeStarRating(hp, maxHp) : 0;
  const tier = getRankTier(matchScore);

  return (
    <div className="modal-backdrop">
      <div className="modal-card modal-wide">
        <div className="panel-title-row">
          <span className={victory ? 'badge-success' : 'badge-danger'}>
            {victory ? 'CHIẾN THẮNG TOÀN DIỆN' : 'THÀNH TRÌ THẤT THỦ'}
          </span>
          <span
            className="rank-tier-pill"
            style={{ color: tier.color, background: tier.badgeBg }}
          >
            Điểm STEM: {matchScore.toLocaleString()} · {tier.name}
          </span>
        </div>
        {victory && (
          <div className="star-rating-row" aria-label={`Đạt ${stars} trên 3 sao`}>
            {[1, 2, 3].map((n) => (
              <span key={n} className={`star-icon ${n <= stars ? 'is-lit' : ''}`}>
                ★
              </span>
            ))}
          </div>
        )}
        <h2 className="modal-title">
          {victory
            ? 'Phiếu Đánh Giá Năng Lực STEM'
            : mode === 'endless'
              ? `Kỷ lục Sinh Tồn: Dừng ở Wave ${waveReached}`
              : `Dừng bước ở Wave ${waveReached}`}
        </h2>
        <p className="modal-desc">
          {victory
            ? `Bạn đã bảo vệ Thành Trì với ${hp}/${maxHp} HP và đã được ghi danh lên Bảng Xếp Hạng!`
            : 'Điểm trận đấu đã được lưu vào Bảng Xếp Hạng — hãy tối ưu lại góc α & phối hợp Kháng thể nhé!'}
        </p>

        <div className="knowledge-grid" style={{ marginBottom: 14 }}>
          <div className="knowledge-box bio-box">
            <span className="k-tag">🧬 KẾT QUẢ SINH HỌC</span>
            <p>
              Hạ gục: <strong>{stats.totalKills}</strong> mầm bệnh · Trung hòa:{' '}
              <strong>{stats.toxinsNeutralized}</strong> Độc tố · Chặn nhân bản:{' '}
              <strong>{stats.virusesInterrupted}</strong> Virus · Trí nhớ:{' '}
              <strong>
                VK {memory.bacteria.tier} / VR {memory.virus.tier} / ĐT {memory.toxin.tier}
              </strong>
            </p>
          </div>
          <div className="knowledge-box math-box">
            <span className="k-tag">📐 KẾT QUẢ TOÁN OXY</span>
            <p>
              Khai thác: <strong>{stats.quadrantsUsed.length}/4</strong> góc phần tư Oxy ·
              Nhiệm vụ STEM đạt: <strong>{stats.missionsCompleted}</strong> · Quiz đúng:{' '}
              <strong>{stats.quizzesCorrectThisMatch}</strong> câu · Đòn giao vùng kháng thể:{' '}
              <strong>{stats.opsonizedHits}</strong>
            </p>
          </div>
        </div>

        {/* Detailed Battle Report: Damage Contribution by Unit */}
        {stats.totalDamageDealt > 0 && (
          <div className="battle-report-box">
            <div className="panel-title-row" style={{ marginBottom: 8 }}>
              <span className="k-tag" style={{ marginBottom: 0 }}>
                📊 BÁO CÁO CHIẾN ĐẤU · TỔNG SÁT THƯƠNG: {stats.totalDamageDealt.toLocaleString()}
              </span>
            </div>
            <div className="damage-bars-list">
              {(
                [
                  { key: 'macrophage', label: 'Đại thực bào (Hình tròn)', color: '#22c55e' },
                  { key: 'bcell', label: 'Tế bào B (Parabol)', color: '#38bdf8' },
                  { key: 'tcell', label: 'Tế bào T (Hình quạt)', color: '#f59e0b' },
                  { key: 'hero', label: 'Hero Đại Tướng T-Cyto', color: '#f43f5e' },
                  { key: 'spells', label: 'Kỹ năng [1] & [2]', color: '#a855f7' },
                ] as const
              ).map((item) => {
                const dmg = stats.damageBySource?.[item.key] ?? 0;
                const pct = Math.round((dmg / Math.max(1, stats.totalDamageDealt)) * 100);
                return (
                  <div key={item.key} className="damage-bar-row">
                    <div className="damage-bar-head">
                      <span>{item.label}</span>
                      <strong>
                        {dmg.toLocaleString()} ({pct}%)
                      </strong>
                    </div>
                    <div className="memory-bar-bg">
                      <div
                        className="memory-bar-fill"
                        style={{ width: `${pct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="end-actions-row" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onBackToModes}
          >
            Về Cổng Chế Độ
          </button>
          <button
            type="button"
            className="btn btn-quiz"
            onClick={onOpenLeaderboard}
          >
            🏆 Bảng Xếp Hạng
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onRestart}
          >
            Chơi lại màn này
          </button>
        </div>
      </div>
    </div>
  );
}
