import { useEffect, useMemo, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { getMapById } from '../data/map';
import { getBonusQuizStars } from '../data/techTree';
import { redeemGiftcodeApi } from '../network/onlineApi';
import { SPRITE_PATHS } from '../scene/spriteTextures';
import { useAuthStore } from '../store/authStore';
import {
  DEFAULT_ACCOUNT_PROGRESS,
  createFreshDaily,
  getTodayDateKey,
  useSettingsStore,
  type CommanderAvatarId,
} from '../store/settingsStore';

interface ProfileHubModalProps {
  initialTab?: 'profile' | 'daily' | 'history' | 'giftcode';
  onClose: () => void;
}

const AVATAR_OPTIONS: Array<{ id: CommanderAvatarId; label: string; src: string }> = [
  { id: 'hero', label: 'Đại Tướng T-Cyto', src: SPRITE_PATHS.hero_idle },
  { id: 'macrophage', label: 'Đại thực bào', src: SPRITE_PATHS.macrophage },
  { id: 'bcell', label: 'Tế bào B', src: SPRITE_PATHS.bcell },
  { id: 'tcell', label: 'Tế bào T', src: SPRITE_PATHS.tcell },
];

export function ProfileHubModal({
  initialTab = 'profile',
  onClose,
}: ProfileHubModalProps) {
  const [tab, setTab] = useState<'profile' | 'daily' | 'history' | 'giftcode'>(
    initialTab
  );

  const user = useAuthStore((s) => s.user);
  const updateDisplayName = useAuthStore((s) => s.updateDisplayName);
  const userId = user?.id ?? 'guest';

  const profilesByUserId = useSettingsStore((s) => s.profilesByUserId);
  const setAvatarId = useSettingsStore((s) => s.setAvatarId);
  const claimDailyQuest = useSettingsStore((s) => s.claimDailyQuest);
  const applyGiftcodeReward = useSettingsStore((s) => s.applyGiftcodeReward);

  const progress = useMemo(
    () => profilesByUserId[userId] ?? DEFAULT_ACCOUNT_PROGRESS,
    [profilesByUserId, userId]
  );

  const daily = useMemo(() => {
    const today = getTodayDateKey();
    return progress.daily && progress.daily.dateKey === today
      ? progress.daily
      : createFreshDaily();
  }, [progress.daily]);

  const [nameInput, setNameInput] = useState(user?.displayName ?? '');
  const [nameFeedback, setNameFeedback] = useState<string | null>(null);

  const [giftInput, setGiftInput] = useState('');
  const [giftStatus, setGiftStatus] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [giftLoading, setGiftLoading] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const mapStars = Object.values(progress.starsByMap).reduce((s, v) => s + v, 0);
  const totalStars =
    mapStars +
    getBonusQuizStars(progress.totalQuizzesCorrect) +
    (progress.bonusGiftStars ?? 0);

  const dailyQuests = [
    {
      id: 'dq_play_1',
      title: 'Tham gia 1 trận phòng thủ bất kỳ',
      progress: daily.matchesPlayed,
      target: 1,
      rewardStars: 1,
    },
    {
      id: 'dq_quiz_2',
      title: 'Trả lời đúng 2 câu Mini Quiz Sinh–Toán',
      progress: daily.quizzesToday,
      target: 2,
      rewardStars: 1,
    },
    {
      id: 'dq_win_1',
      title: 'Chiến thắng 1 trận Chiến Dịch / Boss Rush',
      progress: daily.winsToday,
      target: 1,
      rewardStars: 1,
    },
  ];

  const handleSaveName = () => {
    const res = updateDisplayName(nameInput);
    if (res.ok) {
      soundEngine.playUpgrade();
      setNameFeedback('✓ Đã cập nhật tên Chỉ huy thành công!');
    } else {
      setNameFeedback(res.error ?? 'Không thể đổi tên.');
    }
  };

  const handleClaimDaily = (questId: string, rewardStars: number) => {
    if (claimDailyQuest(userId, questId, rewardStars)) {
      soundEngine.playMemoryUp();
    }
  };

  const handleRedeemGift = async () => {
    const clean = giftInput.trim().toUpperCase();
    if (!clean) return;
    if ((progress.redeemedCodes ?? []).includes(clean)) {
      setGiftStatus({
        ok: false,
        text: `Tài khoản này đã nhận mã "${clean}" trước đó rồi.`,
      });
      return;
    }
    setGiftLoading(true);
    setGiftStatus(null);
    const res = await redeemGiftcodeApi(clean);
    setGiftLoading(false);

    if (res.ok && res.code && res.rewardStars) {
      applyGiftcodeReward(userId, res.code, res.rewardStars);
      soundEngine.playMemoryUp();
      setGiftStatus({
        ok: true,
        text: `🎉 Thành công! Nhận +${res.rewardStars}★ Công nghệ — ${res.description ?? ''}`,
      });
      setGiftInput('');
    } else {
      setGiftStatus({
        ok: false,
        text: res.error ?? 'Mã Giftcode không hợp lệ.',
      });
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card modal-wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-title-row">
          <div>
            <span className="badge-stem">TRUNG TÂM CHỈ HUY STEM</span>
            <h2 className="modal-title" style={{ marginBottom: 4 }}>
              Hồ Sơ · Nhiệm Vụ Ngày · Lịch Sử · Giftcode
            </h2>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="tab-strip">
          <button
            type="button"
            className={`tab-btn ${tab === 'profile' ? 'is-active' : ''}`}
            onClick={() => setTab('profile')}
          >
            👤 Hồ sơ
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'daily' ? 'is-active' : ''}`}
            onClick={() => setTab('daily')}
          >
            📅 Nhiệm vụ ngày
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'history' ? 'is-active' : ''}`}
            onClick={() => setTab('history')}
          >
            📜 Lịch sử ({(progress.matchHistory ?? []).length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'giftcode' ? 'is-active' : ''}`}
            onClick={() => setTab('giftcode')}
          >
            🎁 Giftcode
          </button>
        </div>

        {tab === 'profile' && (
          <div className="compendium-scroll">
            <div className="knowledge-grid" style={{ marginBottom: 14 }}>
              <div className="comp-item">
                <strong>Chọn Avatar Chỉ Huy</strong>
                <div className="avatar-pick-grid">
                  {AVATAR_OPTIONS.map((av) => {
                    const active = (progress.avatarId ?? 'hero') === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        className={`avatar-pick-btn ${active ? 'is-active' : ''}`}
                        onClick={() => {
                          setAvatarId(userId, av.id);
                          soundEngine.playClick();
                        }}
                      >
                        <img src={av.src} alt={av.label} />
                        <span>{av.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="comp-item">
                <strong>Thông tin Tài khoản &amp; Thành tích</strong>
                <p style={{ marginTop: 6 }}>
                  Tài khoản:{' '}
                  <strong>{user ? `${user.displayName} (@${user.username})` : 'Chỉ Huy Khách (Guest)'}</strong>
                  <br />
                  Tổng Sao tích lũy: <strong style={{ color: '#facc15' }}>★ {totalStars}</strong> ·
                  Quiz đúng: <strong>{progress.totalQuizzesCorrect}</strong> · Kỷ lục Vô tận:{' '}
                  <strong>Wave {progress.bestEndlessWave}</strong>
                </p>

                {user && (
                  <div style={{ marginTop: 10 }}>
                    <label className="auth-field">
                      <span>Đổi tên hiển thị</span>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <input
                          type="text"
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          maxLength={28}
                          style={{ flex: 1 }}
                        />
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={handleSaveName}
                        >
                          Lưu
                        </button>
                      </div>
                    </label>
                    {nameFeedback && (
                      <div style={{ fontSize: 12, marginTop: 6, color: '#86efac' }}>
                        {nameFeedback}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'daily' && (
          <div className="compendium-scroll">
            <p className="modal-desc" style={{ marginBottom: 10 }}>
              Hoàn thành nhiệm vụ STEM hôm nay ({daily.dateKey}) để nhận thêm{' '}
              <strong style={{ color: '#facc15' }}>★ Sao Công Nghệ</strong> nâng cấp Cây Công Nghệ!
            </p>
            <div className="daily-quest-list">
              {dailyQuests.map((q) => {
                const done = q.progress >= q.target;
                const claimed = daily.claimedIds.includes(q.id);
                const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                return (
                  <div key={q.id} className="daily-quest-card">
                    <div style={{ flex: 1 }}>
                      <div className="panel-title-row" style={{ marginBottom: 4 }}>
                        <strong>{q.title}</strong>
                        <span style={{ fontSize: 12, color: '#94a3b8' }}>
                          {Math.min(q.progress, q.target)} / {q.target}
                        </span>
                      </div>
                      <div className="memory-bar-bg">
                        <div
                          className="memory-bar-fill"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: done ? '#22c55e' : '#38bdf8',
                          }}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`btn ${claimed ? 'btn-secondary' : 'btn-primary'}`}
                      disabled={!done || claimed}
                      onClick={() => handleClaimDaily(q.id, q.rewardStars)}
                    >
                      {claimed
                        ? '✓ Đã nhận'
                        : done
                          ? `Nhận +${q.rewardStars}★`
                          : `+${q.rewardStars}★`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'history' && (
          <div className="compendium-scroll">
            {(progress.matchHistory ?? []).length === 0 ? (
              <div className="comp-item" style={{ textAlign: 'center', padding: 24 }}>
                Chưa có lịch sử trận đấu nào. Hãy chơi 1 trận để ghi nhận báo cáo chiến đấu!
              </div>
            ) : (
              <div className="history-list">
                {(progress.matchHistory ?? []).map((h) => {
                  const map = getMapById(h.mapId);
                  return (
                    <div key={h.id} className="history-row">
                      <span className={h.victory ? 'badge-success' : 'badge-danger'}>
                        {h.victory ? 'THẮNG' : 'THUA'}
                      </span>
                      <div style={{ flex: 1 }}>
                        <strong>
                          {map.name} · {h.mode === 'campaign' ? 'Chiến dịch' : h.mode === 'endless' ? 'Vô tận' : 'Boss Rush'}
                        </strong>
                        <div style={{ fontSize: 11.5, color: '#94a3b8' }}>
                          Wave {h.waveReached} · Hạ {h.kills} mầm bệnh · Quiz đúng {h.quizzesCorrect} ·{' '}
                          {new Date(h.timestamp).toLocaleString('vi-VN')}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <strong style={{ color: '#38bdf8' }}>
                          {h.score.toLocaleString()} điểm
                        </strong>
                        {h.stars > 0 && (
                          <div style={{ color: '#facc15', fontSize: 12 }}>
                            {'★'.repeat(h.stars)}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'giftcode' && (
          <div className="compendium-scroll">
            <div className="comp-item">
              <strong>🎁 Nhập Mã Quà Tặng / Mã Lớp Học STEM</strong>
              <p style={{ marginTop: 4, marginBottom: 10 }}>
                Nhập mã Giftcode do Giáo viên hoặc Admin phát hành để nhận thưởng{' '}
                <strong style={{ color: '#facc15' }}>★ Sao Công Nghệ</strong>. (Thử ngay mã chào
                mừng: <code>STEM2026</code> hoặc <code>TCYTO</code>)
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="room-code-input"
                  style={{ flex: 1, fontSize: 15, letterSpacing: 2, padding: '8px 12px' }}
                  placeholder="Nhập mã Giftcode (VD: STEM2026)"
                  value={giftInput}
                  onChange={(e) => setGiftInput(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void handleRedeemGift();
                  }}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={giftLoading || !giftInput.trim()}
                  onClick={() => void handleRedeemGift()}
                >
                  {giftLoading ? 'Đang kiểm tra...' : 'Đổi Quà'}
                </button>
              </div>

              {giftStatus && (
                <div
                  className={`quiz-feedback ${giftStatus.ok ? 'is-ok' : 'is-bad'}`}
                  style={{ marginTop: 10 }}
                >
                  <strong>{giftStatus.text}</strong>
                </div>
              )}

              {(progress.redeemedCodes ?? []).length > 0 && (
                <div style={{ marginTop: 12, fontSize: 12, color: '#94a3b8' }}>
                  Mã đã sử dụng:{' '}
                  {(progress.redeemedCodes ?? []).map((c) => (
                    <span key={c} className="coord-chip" style={{ marginRight: 6 }}>
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
