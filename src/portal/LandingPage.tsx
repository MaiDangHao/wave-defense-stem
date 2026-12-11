import { ENEMY_DEFINITIONS } from '../data/enemies';
import { TOWER_DEFINITIONS, TOWER_ORDER } from '../data/towers';
import type { SystemAnnouncement } from '../network/onlineApi';
import { LOGO_PATH, SPRITE_PATHS } from '../scene/spriteTextures';
import { useAuthStore } from '../store/authStore';

interface LandingPageProps {
  soundMuted: boolean;
  announcement: SystemAnnouncement | null;
  onToggleSound: () => void;
  onEnterPortal: () => void;
  onOpenCompendium: () => void;
  onOpenLeaderboard: () => void;
  onOpenProfileHub: (tab?: 'profile' | 'daily' | 'history' | 'giftcode') => void;
  onOpenAdmin: () => void;
  onOpenAuth: (tab: 'login' | 'register') => void;
}

export function LandingPage({
  soundMuted,
  announcement,
  onToggleSound,
  onEnterPortal,
  onOpenCompendium,
  onOpenLeaderboard,
  onOpenProfileHub,
  onOpenAdmin,
  onOpenAuth,
}: LandingPageProps) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <div className="landing-page">
      <nav className="landing-nav">
        <div className="top-bar-brand">
          <img
            src={LOGO_PATH}
            alt="Thành Trì Tri Thức 3D"
            className="brand-logo-img"
          />
          <div>
            <span className="brand-title">Thành Trì Tri Thức</span>
            <span className="brand-sub" style={{ display: 'block' }}>
              3D Bio-Lab Wave Defense
            </span>
          </div>
        </div>

        <div className="landing-nav-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onToggleSound}
            title={soundMuted ? 'Bật nhạc nền chill trang chủ' : 'Tắt âm thanh'}
          >
            {soundMuted ? '🔇 Nhạc: Tắt' : '🎵 Nhạc Chill'}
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
            Sổ tay Tri Thức
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onOpenProfileHub('giftcode')}
            title="Hồ sơ Chỉ huy, Nhiệm vụ ngày & Nhập Giftcode"
          >
            🎁 Quà &amp; Hồ sơ
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onOpenAdmin}
            title="Trang Quản trị / Giáo viên (Admin CMS)"
          >
            🛡️ Admin
          </button>

          {user ? (
            <>
              <div className="user-badge" title={user.email}>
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
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onOpenAuth('login')}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                className="btn btn-quiz"
                onClick={() => onOpenAuth('register')}
              >
                Đăng ký
              </button>
            </>
          )}

          <button
            type="button"
            className="btn btn-primary"
            onClick={onEnterPortal}
          >
            Vào Cổng Chế Độ →
          </button>
        </div>
      </nav>

      <main className="landing-content">
        {announcement && (
          <div className="announcement-banner">
            <span className="badge-stem">📢 THÔNG BÁO</span>
            <strong>{announcement.title}:</strong>
            <span>{announcement.message}</span>
          </div>
        )}
        <section className="hero-section">
          <img
            src={LOGO_PATH}
            alt="Logo Thành Trì Tri Thức 3D - Wave Defense"
            className="hero-logo-img"
          />

          <div className="hero-badge-row">
            <span className="badge-stem">3D BIO-LAB DIORAMA</span>
            <span className="badge-stem">SINH HỌC MIỄN DỊCH × TOÁN OXY</span>
            <span className="badge-stem">60 FPS WEBGL</span>
          </div>

          <h1 className="hero-title">
            Bảo Vệ <span>Thành Trì Tri Thức</span> Bằng Hệ Miễn Dịch & Hình Học Tọa Độ
          </h1>
          <p className="hero-subtitle">
            Bố trí Đại thực bào, Tế bào B và Tế bào T trên mặt phẳng tọa độ 3D{' '}
            <strong>Oxy</strong>. Căn chỉnh hình tròn, hình quạt và quỹ đạo parabol để chặn
            đứng Vi khuẩn, Virus, Độc tố cùng Siêu mầm bệnh!
          </p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn btn-primary hero-cta-main"
              onClick={onEnterPortal}
            >
              ▶ Chơi Ngay (3 Chế Độ)
            </button>
            {!user && (
              <button
                type="button"
                className="btn btn-quiz hero-cta-sub"
                onClick={() => onOpenAuth('register')}
              >
                Đăng Ký Tài Khoản Chỉ Huy
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary hero-cta-sub"
              onClick={onOpenCompendium}
            >
              Xem Sổ Tay Công Thức
            </button>
          </div>

          <div className="hero-kpi-grid">
            <div className="kpi-card">
              <strong>3</strong>
              <span>Tế bào Miễn dịch 3D</span>
            </div>
            <div className="kpi-card">
              <strong>3 + Boss</strong>
              <span>Nhóm Mầm bệnh đặc trưng</span>
            </div>
            <div className="kpi-card">
              <strong>3 Sân Đấu</strong>
              <span>Chủ đề 3D đổi trực tiếp</span>
            </div>
            <div className="kpi-card">
              <strong>Quiz STEM</strong>
              <span>Trả lời đúng nhận +45 ATP</span>
            </div>
          </div>
        </section>

        <section className="landing-section">
          <div className="section-head">
            <h2>Chơi Game Này Bạn Sẽ Học Được Gì?</h2>
            <p>
              Mọi thao tác đặt tháp, xoay góc và chống quái đều gắn trực tiếp với kiến thức phổ
              thông môn <strong>Sinh học</strong> &amp; <strong>Toán học</strong>.
            </p>
          </div>

          <div className="knowledge-grid" style={{ gap: 16 }}>
            <div className="knowledge-box bio-box" style={{ padding: 18 }}>
              <span className="k-tag" style={{ fontSize: 13 }}>
                🧬 MÔN SINH HỌC — HỆ MIỄN DỊCH NGƯỜI
              </span>
              <ul className="learn-list">
                <li>Phân biệt 3 tác nhân gây bệnh: <strong>Vi khuẩn, Virus, Độc tố</strong>.</li>
                <li>Hiểu vai trò khắc chế của <strong>Đại thực bào, Tế bào B, Tế bào T</strong> &amp; Bạch cầu tiếp viện.</li>
                <li>Nắm cơ chế <strong>Opsonin hóa</strong> (gắn cờ kháng thể tăng sát thương) và <strong>Trí nhớ miễn dịch</strong> (đáp ứng thứ phát mạnh hơn).</li>
              </ul>
            </div>
            <div className="knowledge-box math-box" style={{ padding: 18 }}>
              <span className="k-tag" style={{ fontSize: 13 }}>
                📐 MÔN TOÁN HỌC — TỌA ĐỘ OXY &amp; HÌNH HỌC
              </span>
              <ul className="learn-list">
                <li>Đọc nhanh tọa độ điểm <strong>(a, b)</strong> trên cả <strong>4 góc phần tư</strong> mặt phẳng Oxy.</li>
                <li>Ứng dụng thực tế <strong>Hình tròn</strong> <code>(x−a)²+(y−b)² ≤ R²</code>, <strong>Hình quạt</strong> (góc hướng α, góc mở θ) và <strong>Khoảng cách Euclidean</strong>.</li>
                <li>Điều chỉnh tham số <strong>quỹ đạo hàm số Parabol</strong> <code>v(u) = k·u(u−L)</code> để quét trúng mục tiêu qua khúc cua.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="landing-section">
          <div className="section-head">
            <h2>Đội Hình Miễn Dịch × Cơ Chế Toán Học</h2>
            <p>
              Sinh học quyết định <em>ai khắc chế ai</em> — Toán học quyết định{' '}
              <em>đặt ở đâu và phủ vùng ra sao</em>, cùng <strong>Đại Tướng T-Cyto</strong>{' '}
              cơ động chặn đường!
            </p>
          </div>

          <div className="showcase-grid-4">
            {TOWER_ORDER.map((type) => {
              const def = TOWER_DEFINITIONS[type];
              return (
                <article key={type} className="showcase-card">
                  <div className="enemy-sprite-box">
                    <img
                      src={SPRITE_PATHS[type]}
                      alt={def.name}
                      className="enemy-card-sprite"
                    />
                  </div>
                  <div className="showcase-card-head">
                    <span
                      className="tower-swatch-lg"
                      style={{ backgroundColor: def.color }}
                    />
                    <h3>{def.name}</h3>
                    <span className="cost-tag">{def.levels[0].cost} ATP</span>
                  </div>
                  <p className="showcase-bio">{def.biologyRole}</p>
                  <div className="formula-box">{def.mathMechanism}</div>
                  <div className="showcase-counter">
                    Khắc chế mạnh:{' '}
                    <strong style={{ color: ENEMY_DEFINITIONS[def.strongAgainst].accentColor }}>
                      {ENEMY_DEFINITIONS[def.strongAgainst].name}
                    </strong>
                  </div>
                </article>
              );
            })}

            {/* Hero: Đại Tướng T-Cyto */}
            <article
              className="showcase-card"
              style={{ borderColor: 'rgba(244, 63, 94, 0.6)' }}
            >
              <div className="enemy-sprite-box">
                <img
                  src={SPRITE_PATHS.hero_idle}
                  alt="Đại Tướng T-Cyto"
                  className="enemy-card-sprite"
                />
              </div>
              <div className="showcase-card-head">
                <span
                  className="tower-swatch-lg"
                  style={{ backgroundColor: '#f43f5e' }}
                />
                <h3 style={{ color: '#fda4af' }}>Đại Tướng T-Cyto</h3>
                <span className="cost-tag" style={{ color: '#fda4af' }}>HERO · FREE</span>
              </div>
              <p className="showcase-bio">
                Tế bào T gây độc (Cytotoxic T-cell / CD8+) cơ động: tự do di chuyển chặn đường,
                450 HP tự hồi máu và tung chiêu <strong>Sóng Diệt Virus</strong> diện rộng.
              </p>
              <div className="formula-box">
                Phím H hoặc Click trực tiếp → điều động tới tọa độ (x, y)
              </div>
              <div className="showcase-counter">
                Khắc chế mạnh:{' '}
                <strong style={{ color: '#e9d5ff' }}>Virus (×1.55) &amp; Chặn đường</strong>
              </div>
            </article>
          </div>
        </section>

        <section className="landing-section">
          <div className="section-head">
            <h2>Mầm Bệnh Xâm Nhập & Trí Nhớ Miễn Dịch</h2>
            <p>
              Mỗi mầm bệnh đều có cơ chế sinh học riêng; tiêu diệt càng nhiều, Trí nhớ miễn dịch
              càng tăng sức mạnh toàn đội hình (tới +30% sát thương).
            </p>
          </div>

          <div className="showcase-grid-4">
            {(['bacteria', 'virus', 'toxin', 'boss'] as const).map((eType) => {
              const eDef = ENEMY_DEFINITIONS[eType];
              return (
                <article key={eType} className="showcase-card enemy-showcase">
                  <div className="enemy-sprite-box">
                    <img
                      src={SPRITE_PATHS[eType]}
                      alt={eDef.name}
                      className="enemy-card-sprite"
                    />
                  </div>
                  <div className="showcase-card-head">
                    <span
                      className="tower-swatch-lg"
                      style={{ backgroundColor: eDef.color }}
                    />
                    <h3>{eDef.name}</h3>
                  </div>
                  <p className="showcase-bio">{eDef.biologySummary}</p>
                  <div className="enemy-stat-line">
                    <span>HP cơ bản: {eDef.maxHp}</span>
                    <span>Tốc độ: {eDef.speed}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
