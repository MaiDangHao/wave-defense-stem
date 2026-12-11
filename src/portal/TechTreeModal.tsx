import { useEffect, useMemo } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  DEFAULT_TECH_LEVELS,
  TECH_TREE_NODES,
  getBonusQuizStars,
  getSpentStars,
  type TechNodeId,
} from '../data/techTree';
import { useAuthStore } from '../store/authStore';
import {
  DEFAULT_ACCOUNT_PROGRESS,
  useSettingsStore,
} from '../store/settingsStore';

interface TechTreeModalProps {
  onClose: () => void;
}

export function TechTreeModal({ onClose }: TechTreeModalProps) {
  const user = useAuthStore((s) => s.user);
  const userId = user?.id ?? 'guest';

  const profilesByUserId = useSettingsStore((s) => s.profilesByUserId);
  const upgradeTechNode = useSettingsStore((s) => s.upgradeTechNode);
  const resetTechTree = useSettingsStore((s) => s.resetTechTree);

  const progress = useMemo(
    () => profilesByUserId[userId] ?? DEFAULT_ACCOUNT_PROGRESS,
    [profilesByUserId, userId]
  );

  const techLevels = progress.techLevels ?? DEFAULT_TECH_LEVELS;
  const mapStars = Object.values(progress.starsByMap).reduce((s, v) => s + v, 0);
  const quizBonusStars = getBonusQuizStars(progress.totalQuizzesCorrect);
  const giftStars = progress.bonusGiftStars ?? 0;
  const totalStars = mapStars + quizBonusStars + giftStars;
  const spentStars = getSpentStars(techLevels);
  const availableStars = Math.max(0, totalStars - spentStars);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleUpgrade = (nodeId: TechNodeId) => {
    if (upgradeTechNode(userId, nodeId)) {
      soundEngine.playUpgrade();
    }
  };

  const handleReset = () => {
    resetTechTree(userId);
    soundEngine.playSell();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card modal-wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-title-row">
          <div>
            <span className="badge-stem">CÂY CÔNG NGHỆ MIỄN DỊCH · NÂNG CẤP BẰNG SAO</span>
            <h2 className="modal-title" style={{ marginBottom: 4 }}>
              Phòng Nghiên Cứu Công Nghệ STEM
            </h2>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="tech-star-banner">
          <div>
            <strong>Sao khả dụng: </strong>
            <span className="tech-star-count">★ {availableStars}</span>
            <span className="tech-star-sub">
              {' '}
              (Tổng {totalStars}★ = {mapStars}★ bản đồ + {quizBonusStars}★ Quiz + {giftStars}★ Quà/NV Ngày)
            </span>
          </div>
          {spentStars > 0 && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleReset}
              title="Hoàn lại toàn bộ Sao đã nâng cấp miễn phí để phối lại chiến thuật"
            >
              ↺ Hoàn lại {spentStars}★
            </button>
          )}
        </div>

        <div className="tech-grid">
          {TECH_TREE_NODES.map((node) => {
            const level = techLevels[node.id] ?? 0;
            const isMax = level >= node.maxLevel;
            const nextCost = isMax ? 0 : node.costPerLevel[level];
            const canBuy = !isMax && availableStars >= nextCost;

            return (
              <div
                key={node.id}
                className={`tech-card ${level > 0 ? 'is-unlocked' : ''}`}
              >
                <div className="tech-card-head">
                  <span className="tech-icon">{node.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div className="tech-card-title-row">
                      <strong>{node.name}</strong>
                      <span className="coord-chip">{node.subject}</span>
                    </div>
                    <span className="tech-level-dots">
                      Cấp {level}/{node.maxLevel}
                    </span>
                  </div>
                </div>

                <p className="tech-summary">{node.summary}</p>

                <div className="tech-tiers">
                  <div className={`tech-tier-row ${level >= 1 ? 'is-done' : ''}`}>
                    <span>Lv.1 ({node.costPerLevel[0]}★):</span>
                    <strong>{node.tierDescriptions[0]}</strong>
                  </div>
                  <div className={`tech-tier-row ${level >= 2 ? 'is-done' : ''}`}>
                    <span>Lv.2 ({node.costPerLevel[1]}★):</span>
                    <strong>{node.tierDescriptions[1]}</strong>
                  </div>
                </div>

                <div className="tech-fact">💡 {node.stemFact}</div>

                <button
                  type="button"
                  className={`btn ${isMax ? 'btn-secondary' : 'btn-primary'}`}
                  disabled={!canBuy}
                  onClick={() => handleUpgrade(node.id)}
                  style={{ width: '100%', marginTop: 8 }}
                >
                  {isMax
                    ? '✓ Đã nâng tối đa'
                    : canBuy
                      ? `Nâng cấp Lv.${level + 1} (${nextCost}★)`
                      : `Cần ${nextCost}★ để nâng cấp`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
