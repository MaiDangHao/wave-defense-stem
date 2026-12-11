import { useEffect, useState } from 'react';
import {
  adminCreateGiftcode,
  adminDeleteLeaderboardEntry,
  adminDeleteRoom,
  adminSaveAnnouncement,
  fetchAdminOverview,
  type AdminOverviewData,
} from '../network/onlineApi';

interface AdminDashboardModalProps {
  onAnnouncementChanged: () => void;
  onClose: () => void;
}

export function AdminDashboardModal({
  onAnnouncementChanged,
  onClose,
}: AdminDashboardModalProps) {
  const [adminKey, setAdminKey] = useState('');
  const [authedKey, setAuthedKey] = useState<string | null>(null);
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'overview' | 'leaderboard' | 'rooms' | 'config'>(
    'overview'
  );

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');
  const [configMsg, setConfigMsg] = useState<string | null>(null);

  // Giftcode form
  const [gcCode, setGcCode] = useState('');
  const [gcStars, setGcStars] = useState(2);
  const [gcDesc, setGcDesc] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const loadOverview = async (keyToUse: string) => {
    setLoading(true);
    setError(null);
    const res = await fetchAdminOverview(keyToUse);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setAuthedKey(keyToUse);
    setData(res.data);
    if (res.data.announcement) {
      setAnnTitle(res.data.announcement.title);
      setAnnMsg(res.data.announcement.message);
    }
  };

  const handleDeleteScore = async (userId: string) => {
    if (!authedKey) return;
    await adminDeleteLeaderboardEntry(authedKey, userId);
    await loadOverview(authedKey);
  };

  const handleDeleteRoom = async (code: string) => {
    if (!authedKey) return;
    await adminDeleteRoom(authedKey, code);
    await loadOverview(authedKey);
  };

  const handlePublishAnnouncement = async () => {
    if (!authedKey || !annTitle.trim() || !annMsg.trim()) return;
    await adminSaveAnnouncement(authedKey, {
      title: annTitle.trim(),
      message: annMsg.trim(),
    });
    setConfigMsg('✓ Đã phát Banner thông báo lên Trang chủ!');
    onAnnouncementChanged();
    await loadOverview(authedKey);
  };

  const handleClearAnnouncement = async () => {
    if (!authedKey) return;
    await adminSaveAnnouncement(authedKey, { clear: true });
    setAnnTitle('');
    setAnnMsg('');
    setConfigMsg('✓ Đã tắt Banner thông báo toàn hệ thống.');
    onAnnouncementChanged();
    await loadOverview(authedKey);
  };

  const handleCreateGiftcode = async () => {
    if (!authedKey || !gcCode.trim()) return;
    const res = await adminCreateGiftcode(authedKey, {
      code: gcCode.trim().toUpperCase(),
      rewardStars: gcStars,
      description: gcDesc.trim() || `Quà STEM (+${gcStars}★ Công nghệ)`,
      maxUses: 500,
    });
    if (res.ok) {
      setConfigMsg(`✓ Đã tạo mã Giftcode "${gcCode.trim().toUpperCase()}" (+${gcStars}★)!`);
      setGcCode('');
      setGcDesc('');
      await loadOverview(authedKey);
    } else {
      setConfigMsg(res.error ?? 'Không thể tạo Giftcode.');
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
            <span className="badge-danger">ADMIN CMS · QUẢN TRỊ &amp; GIÁO VIÊN</span>
            <h2 className="modal-title" style={{ marginBottom: 4 }}>
              Trang Quản Trị Hệ Thống Thành Trì Tri Thức
            </h2>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        {!authedKey || !data ? (
          <div className="comp-item" style={{ marginTop: 10 }}>
            <strong>Xác thực Quản trị viên / Giáo viên</strong>
            <p style={{ marginTop: 4, marginBottom: 10 }}>
              Nhập mã khóa quản trị để truy cập thống kê D1, quản lý Bảng Xếp Hạng, đóng phòng
              Online, phát thông báo và tạo Giftcode cho lớp học.
              <br />
              <span style={{ color: '#94a3b8', fontSize: 12 }}>
                (Mã demo mặc định: <code>STEMADMIN2026</code>)
              </span>
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="password"
                className="room-code-input"
                style={{ flex: 1, fontSize: 15, letterSpacing: 1, padding: '8px 12px' }}
                placeholder="Nhập Admin Key..."
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void loadOverview(adminKey);
                }}
              />
              <button
                type="button"
                className="btn btn-primary"
                disabled={loading || !adminKey.trim()}
                onClick={() => void loadOverview(adminKey)}
              >
                {loading ? 'Đang tải...' : 'Đăng nhập Admin'}
              </button>
            </div>
            {error && <div className="auth-error" style={{ marginTop: 10 }}>{error}</div>}
          </div>
        ) : (
          <>
            <div className="panel-title-row" style={{ marginTop: 6, marginBottom: 8 }}>
              <span className="coord-chip">
                Nguồn dữ liệu:{' '}
                {data.source === 'online'
                  ? '● Cloudflare D1 Online'
                  : 'Localhost Preview'}
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => void loadOverview(authedKey)}
                disabled={loading}
              >
                ↻ Làm mới dữ liệu
              </button>
            </div>

            <div className="tab-strip">
              <button
                type="button"
                className={`tab-btn ${tab === 'overview' ? 'is-active' : ''}`}
                onClick={() => setTab('overview')}
              >
                📊 Thống kê
              </button>
              <button
                type="button"
                className={`tab-btn ${tab === 'leaderboard' ? 'is-active' : ''}`}
                onClick={() => setTab('leaderboard')}
              >
                🏆 Người chơi ({data.leaderboard.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${tab === 'rooms' ? 'is-active' : ''}`}
                onClick={() => setTab('rooms')}
              >
                🌐 Phòng Online ({data.rooms.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${tab === 'config' ? 'is-active' : ''}`}
                onClick={() => setTab('config')}
              >
                📢 Thông báo &amp; Giftcode
              </button>
            </div>

            {tab === 'overview' && (
              <div className="compendium-scroll">
                <div className="hero-kpi-grid" style={{ marginTop: 4 }}>
                  <div className="kpi-card">
                    <strong>{data.stats.totalPlayers}</strong>
                    <span>Người chơi trên BXH</span>
                  </div>
                  <div className="kpi-card">
                    <strong>{data.stats.avgScore.toLocaleString()}</strong>
                    <span>Điểm STEM trung bình</span>
                  </div>
                  <div className="kpi-card">
                    <strong>{data.stats.topScore.toLocaleString()}</strong>
                    <span>Điểm kỷ lục cao nhất</span>
                  </div>
                  <div className="kpi-card">
                    <strong>{data.stats.totalQuizzes}</strong>
                    <span>Tổng câu Quiz đúng</span>
                  </div>
                  <div className="kpi-card">
                    <strong>{data.stats.activeRooms}</strong>
                    <span>Phòng Online 6 ký tự</span>
                  </div>
                  <div className="kpi-card">
                    <strong>{data.giftcodes.length}</strong>
                    <span>Mã Giftcode khả dụng</span>
                  </div>
                </div>
              </div>
            )}

            {tab === 'leaderboard' && (
              <div className="compendium-scroll">
                {data.leaderboard.length === 0 ? (
                  <div className="comp-item">Chưa có người chơi nào trên BXH.</div>
                ) : (
                  <div className="history-list">
                    {data.leaderboard.map((row) => (
                      <div key={row.userId} className="history-row">
                        <strong style={{ width: 28, color: '#facc15' }}>#{row.rank}</strong>
                        <div style={{ flex: 1 }}>
                          <strong>{row.displayName}</strong>{' '}
                          <span style={{ fontSize: 11.5, color: '#94a3b8' }}>
                            (@{row.username})
                          </span>
                          <div style={{ fontSize: 11.5, color: '#94a3b8' }}>
                            {row.score.toLocaleString()} điểm · ★{row.stars} · Wave {row.bestWave} ·
                            Quiz {row.quizzesCorrect}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-logout"
                          onClick={() => void handleDeleteScore(row.userId)}
                        >
                          Xóa
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'rooms' && (
              <div className="compendium-scroll">
                {data.rooms.length === 0 ? (
                  <div className="comp-item">Hiện chưa có phòng Online nào.</div>
                ) : (
                  <div className="history-list">
                    {data.rooms.map((rm) => (
                      <div key={rm.code} className="history-row">
                        <span className="coord-chip" style={{ fontWeight: 800 }}>
                          {rm.code}
                        </span>
                        <div style={{ flex: 1 }}>
                          <strong>Chủ phòng: {rm.hostName}</strong>
                          <div style={{ fontSize: 11.5, color: '#94a3b8' }}>
                            Bản đồ: {rm.mapId} · Chế độ: {rm.mode} · {rm.playersCount} người chơi
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-logout"
                          onClick={() => void handleDeleteRoom(rm.code)}
                        >
                          Đóng phòng
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'config' && (
              <div className="compendium-scroll">
                {configMsg && (
                  <div className="quiz-feedback is-ok" style={{ marginBottom: 10 }}>
                    <strong>{configMsg}</strong>
                  </div>
                )}

                <div className="knowledge-grid">
                  <div className="comp-item">
                    <strong>📢 Banner Thông báo Trang chủ</strong>
                    <div className="auth-form" style={{ marginTop: 8 }}>
                      <label className="auth-field">
                        <span>Tiêu đề thông báo</span>
                        <input
                          type="text"
                          placeholder="VD: Giải Đấu STEM Tuần 12!"
                          value={annTitle}
                          onChange={(e) => setAnnTitle(e.target.value)}
                        />
                      </label>
                      <label className="auth-field">
                        <span>Nội dung ngắn</span>
                        <input
                          type="text"
                          placeholder="VD: Nhập mã STEM2026 để nhận +2★ Công nghệ!"
                          value={annMsg}
                          onChange={(e) => setAnnMsg(e.target.value)}
                        />
                      </label>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => void handlePublishAnnouncement()}
                          style={{ flex: 1 }}
                        >
                          Phát thông báo
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => void handleClearAnnouncement()}
                        >
                          Tắt Banner
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="comp-item">
                    <strong>🎁 Tạo Mã Giftcode Mới</strong>
                    <div className="auth-form" style={{ marginTop: 8 }}>
                      <div className="auth-row-2">
                        <label className="auth-field">
                          <span>Mã Giftcode</span>
                          <input
                            type="text"
                            placeholder="VD: LOP10A1"
                            value={gcCode}
                            onChange={(e) => setGcCode(e.target.value.toUpperCase())}
                          />
                        </label>
                        <label className="auth-field">
                          <span>Thưởng Sao (1–5★)</span>
                          <input
                            type="number"
                            min={1}
                            max={5}
                            value={gcStars}
                            onChange={(e) => setGcStars(Number(e.target.value))}
                          />
                        </label>
                      </div>
                      <label className="auth-field">
                        <span>Mô tả quà tặng</span>
                        <input
                          type="text"
                          placeholder="VD: Quà thưởng tiết Sinh học lớp 10A1"
                          value={gcDesc}
                          onChange={(e) => setGcDesc(e.target.value)}
                        />
                      </label>
                      <button
                        type="button"
                        className="btn btn-quiz"
                        onClick={() => void handleCreateGiftcode()}
                      >
                        + Phát hành Giftcode
                      </button>
                    </div>
                  </div>
                </div>

                {data.giftcodes.length > 0 && (
                  <div className="comp-item" style={{ marginTop: 12 }}>
                    <strong>Danh sách Giftcode đang hoạt động</strong>
                    <div className="history-list" style={{ marginTop: 8 }}>
                      {data.giftcodes.map((g) => (
                        <div key={g.code} className="history-row">
                          <span className="coord-chip" style={{ fontWeight: 800 }}>
                            {g.code}
                          </span>
                          <div style={{ flex: 1, fontSize: 12 }}>
                            <strong>+{g.rewardStars}★</strong> — {g.description}
                          </div>
                          <span style={{ fontSize: 11.5, color: '#94a3b8' }}>
                            Đã dùng: {g.usedCount}/{g.maxUses}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
