import { useMemo } from 'react';
import { MAP_LIST, type MapId } from '../data/map';
import { getBonusQuizStars, getSpentStars } from '../data/techTree';
import type { GameMode } from '../game/types';
import { CAMPAIGN_MAP_PATH, LOGO_PATH } from '../scene/spriteTextures';
import { useAuthStore } from '../store/authStore';
import {
  DEFAULT_ACCOUNT_PROGRESS,
  useSettingsStore,
} from '../store/settingsStore';

interface ModeMenuProps {
  onSelectMode: (mode: GameMode) => void;
  onBackHome: () => void;
  onOpenCompendium: () => void;
  onOpenSettings: () => void;
  onOpenLeaderboard: () => void;
  onOpenOnlineRoom: () => void;
  onOpenTechTree: () => void;
  onOpenProfileHub: (tab?: 'profile' | 'daily' | 'history' | 'giftcode') => void;
  onOpenAdmin: () => void;
  onOpenAuth: (tab: 'login' | 'register') => void;
}

const ACHIEVEMENT_LABELS: Record<string, string> = {
  first_win: '🏆 Chiến Thắng Đầu Tiên',
  three_stars: '★★★ Tuyệt Đối 3 Sao',
  quiz_master: '🎓 Thủ Khoa STEM (5 Quiz)',
  endless_8: '♾️ Chiến Binh Vô Tận (Wave 8+)',
};

export function ModeMenu({
  onSelectMode,
  onBackHome,
  onOpenCompendium,
  onOpenSettings,
  onOpenLeaderboard,
  onOpenOnlineRoom,
  onOpenTechTree,
  onOpenProfileHub,
  onOpenAdmin,
  onOpenAuth,
}: ModeMenuProps) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const userId = user?.id ?? 'guest';

  const selectedMapId = useSettingsStore((s) => s.selectedMapId);
  const setSelectedMapId = useSettingsStore((s) => s.setSelectedMapId);
  const profilesByUserId = useSettingsStore((s) => s.profilesByUserId);

  const progress = useMemo(
    () => profilesByUserId[userId] ?? DEFAULT_ACCOUNT_PROGRESS,
    [profilesByUserId, userId]
  );

  const mapStars = Object.values(progress.starsByMap).reduce(
    (sum, s) => sum + s,
    0
  );
  const totalStars =
    mapStars +
    getBonusQuizStars(progress.totalQuizzesCorrect) +
    (progress.bonusGiftStars ?? 0);
  const availableStars = Math.max(0, totalStars - getSpentStars(progress.techLevels));

  return (
    <div className="mode-menu-page">
      <header className="mode-menu-header">
        <div className="top-bar-brand">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onBackHome}
            title="Quay về trang chủ"
          >
            ← Trang chủ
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
            <h1 className="brand-title">Cổng Chế Độ & Bản Đồ Chiến Dịch</h1>
            <p className="brand-sub">Chọn khu vực Oxy và chế độ đấu để xuất kích</p>
          </div>
        </div>

        <div className="mode-profile-bar">
          <div className="stat-pill">
            <span className="stat-label">Sao (Dư / Tổng)</span>
            <span className="stat-value" style={{ color: '#facc15' }}>
              ★ {availableStars} / {totalStars}
            </span>
          </div>
          <div className="stat-pill">
            <span className="stat-label">Kỷ lục Vô tận</span>
            <span className="stat-value">Wave {progress.bestEndlessWave}</span>
          </div>
          <div className="stat-pill">
            <span className="stat-label">Quiz đúng</span>
            <span className="stat-value">{progress.totalQuizzesCorrect}</span>
          </div>

          {user ? (
            <>
              <div className="user-badge" title={`@${user.username} · ${user.email}`}>
                <span className="user-avatar">
                  {user.displayName.slice(0, 1).toUpperCase()}
                </span>
                <span>{user.displayName}</span>
              </div>
              <button
                type="button"
                className="btn btn-logout"
                onClick={logout}
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-quiz"
              onClick={() => onOpenAuth('login')}
            >
              Đăng nhập / Đăng ký
            </button>
          )}

          <button
            type="button"
            className="btn btn-quiz"
            onClick={onOpenTechTree}
            title="Dùng Sao để nâng cấp vĩnh viễn Công nghệ Miễn dịch & Toán Oxy"
          >
            🌳 Cây Công Nghệ {availableStars > 0 ? `(${availableStars}★)` : ''}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onOpenProfileHub('daily')}
            title="Hồ sơ Chỉ huy, Nhiệm vụ Hàng ngày, Lịch sử trận đấu & Giftcode"
          >
            👤 Hồ sơ &amp; NV Ngày
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onOpenOnlineRoom}
          >
            🌐 Phòng Online (6 ký tự)
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onOpenLeaderboard}
          >
            🏆 Bảng Xếp Hạng
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onOpenCompendium}
          >
            [?] Sổ tay
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onOpenSettings}
          >
            ⚙ Cài đặt
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onOpenAdmin}
            title="Trang Quản trị / Giáo viên (Admin CMS)"
          >
            🛡️ Admin
          </button>
        </div>
      </header>

      <div className="campaign-selector-wrap">
        <div className="campaign-banner-card">
          <img
            src={CAMPAIGN_MAP_PATH}
            alt="Bản đồ Chiến dịch Thành Trì Tri Thức"
            className="campaign-banner-img"
          />
          <div className="campaign-map-strip">
            {MAP_LIST.map((m) => {
              const isSelected = selectedMapId === m.id;
              const earnedStars = progress.starsByMap[m.id as MapId] ?? 0;
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`map-chip-card ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => setSelectedMapId(m.id)}
                >
                  <div className="panel-title-row" style={{ marginBottom: 4 }}>
                    <span
                      className="map-region-tag"
                      style={{ color: m.accentColor }}
                    >
                      {m.regionLabel}
                    </span>
                    <span className="map-stars">
                      {[1, 2, 3].map((n) => (
                        <span
                          key={n}
                          style={{
                            color:
                              n <= earnedStars
                                ? '#facc15'
                                : 'rgba(148,163,184,0.3)',
                          }}
                        >
                          ★
                        </span>
                      ))}
                    </span>
                  </div>
                  <strong>{m.name}</strong>
                  <span className="map-diff-tag">{m.difficultyLabel}</span>
                  <span>{m.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        {progress.achievements.length > 0 && (
          <div className="achievements-bar">
            <span className="ach-label">Thành tựu đã mở:</span>
            {progress.achievements.map((id) => (
              <span key={id} className="ach-pill">
                {ACHIEVEMENT_LABELS[id] ?? id}
              </span>
            ))}
          </div>
        )}
      </div>

      <main className="mode-cards-grid" style={{ paddingTop: 12 }}>
        <article className="mode-poster mode-campaign">
          <span className="mode-badge">CHUẨN STEM · 6 WAVE</span>
          <h2>Chiến Dịch Thành Trì</h2>
          <p>
            Lộ trình học thuật bài bản qua 6 đợt xâm nhập cùng Hero T-Cyto, 2 kỹ năng Kingdom
            Rush và thẻ kiến thức Sinh–Toán sau mỗi Wave.
          </p>
          <ul className="mode-bullets">
            <li>Khởi đầu: 220 ATP · 20 HP Thành Trì</li>
            <li>Chấm điểm 1★ – 3★ lưu riêng cho từng bản đồ</li>
          </ul>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => onSelectMode('campaign')}
          >
            ▶ Chơi Chiến Dịch
          </button>
        </article>

        <article className="mode-poster mode-endless">
          <span className="mode-badge badge-purple">VÔ HẠN · ĐUA KỶ LỤC</span>
          <h2>Sinh Tồn Vô Tận (Endless)</h2>
          <p>
            Mầm bệnh tràn vào không hồi kết với mật độ và máu tăng liên tục. Cứ mỗi 3 Wave từ đợt
            6 trở đi sẽ xuất hiện Boss đột biến.
          </p>
          <ul className="mode-bullets">
            <li>Tự lưu kỷ lục Wave cao nhất theo tài khoản</li>
            <li>Làm Mini Quiz mỗi đợt để tích +45 ATP</li>
          </ul>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => onSelectMode('endless')}
          >
            ▶ Chơi Vô Tận
          </button>
        </article>

        <article className="mode-poster mode-boss">
          <span className="mode-badge badge-crimson">CAO THỦ · 4 ĐỢT TINH NHUỆ</span>
          <h2>Thử Thách Boss Rush</h2>
          <p>
            Nhận ngay ngân sách lớn 420 ATP để thiết kế miền giao hỏa lực trên mặt phẳng Oxy và
            đối đầu trực diện Song Trùng Siêu Mầm Bệnh!
          </p>
          <ul className="mode-bullets">
            <li>Khởi đầu: 420 ATP · 4 đợt cực gắt</li>
            <li>Thử thách đỉnh cao cho Hero T-Cyto & kỹ năng [1]/[2]</li>
          </ul>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => onSelectMode('boss_rush')}
          >
            ▶ Khiêu Chiến Boss Rush
          </button>
        </article>
      </main>
    </div>
  );
}
