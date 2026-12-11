import { useEffect } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { ARENA_SKIN_LIST } from '../data/arenaSkins';
import { useAuthStore } from '../store/authStore';
import { useSettingsStore } from '../store/settingsStore';

interface SettingsModalProps {
  onClose: () => void;
  onOpenAuth: (tab: 'login' | 'register') => void;
}

export function SettingsModal({ onClose, onOpenAuth }: SettingsModalProps) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const graphicsQuality = useSettingsStore((s) => s.graphicsQuality);
  const arenaSkin = useSettingsStore((s) => s.arenaSkin);
  const showFps = useSettingsStore((s) => s.showFps);
  const academicMode = useSettingsStore((s) => s.academicMode);
  const soundMuted = useSettingsStore((s) => s.soundMuted);
  const sfxVolume = useSettingsStore((s) => s.sfxVolume);
  const bgmVolume = useSettingsStore((s) => s.bgmVolume);
  const setGraphicsQuality = useSettingsStore((s) => s.setGraphicsQuality);
  const setArenaSkin = useSettingsStore((s) => s.setArenaSkin);
  const setShowFps = useSettingsStore((s) => s.setShowFps);
  const setAcademicMode = useSettingsStore((s) => s.setAcademicMode);
  const setSoundMuted = useSettingsStore((s) => s.setSoundMuted);
  const setSfxVolume = useSettingsStore((s) => s.setSfxVolume);
  const setBgmVolume = useSettingsStore((s) => s.setBgmVolume);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card modal-wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-title-row">
          <div>
            <span className="badge-stem">CÀI ĐẶT HỆ THỐNG</span>
            <h2 className="modal-title" style={{ marginBottom: 4 }}>
              Đồ Họa 3D & Hiển Thị Học Thuật
            </h2>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="settings-section">
          <h3>Tài khoản Chỉ huy</h3>
          <div className="toggle-row" style={{ cursor: 'default' }}>
            {user ? (
              <>
                <div>
                  <strong>{user.displayName}</strong>
                  <span>
                    @{user.username} · {user.email}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-logout"
                  onClick={() => logout()}
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <div>
                  <strong>Đang chơi chế độ Khách</strong>
                  <span>Đăng nhập hoặc đăng ký để lưu thông tin Chỉ huy của bạn.</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      onClose();
                      onOpenAuth('login');
                    }}
                  >
                    Đăng nhập
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      onClose();
                      onOpenAuth('register');
                    }}
                  >
                    Đăng ký
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="settings-section">
          <h3>Chất lượng Đồ họa 3D</h3>
          <div className="quality-row">
            <button
              type="button"
              className={`quality-card ${graphicsQuality === 'high' ? 'is-selected' : ''}`}
              onClick={() => setGraphicsQuality('high')}
            >
              <strong>✦ Cao (Bloom & Bóng mềm)</strong>
              <span>Bật hiệu ứng phát sáng Neon Lab, đổ bóng sắc nét, DPR cao.</span>
            </button>
            <button
              type="button"
              className={`quality-card ${graphicsQuality === 'smooth' ? 'is-selected' : ''}`}
              onClick={() => setGraphicsQuality('smooth')}
            >
              <strong>⚡ Mượt (Ưu tiên 60 FPS)</strong>
              <span>Tắt hậu kỳ Bloom & hạ DPR=1, mượt tối đa trên laptop văn phòng.</span>
            </button>
          </div>
        </div>

        <div className="settings-section">
          <h3>Chủ đề Sân Đấu 3D (Đổi trực tiếp)</h3>
          <div className="skin-grid">
            {ARENA_SKIN_LIST.map((skin) => (
              <button
                key={skin.id}
                type="button"
                className={`skin-card ${arenaSkin === skin.id ? 'is-selected' : ''}`}
                onClick={() => setArenaSkin(skin.id)}
              >
                <div
                  className="skin-preview"
                  style={{
                    background: `linear-gradient(135deg, ${skin.boardColor}, ${skin.deskColor})`,
                    borderColor: skin.previewAccent,
                  }}
                >
                  <span
                    className="skin-dot"
                    style={{ backgroundColor: skin.flaskColorLeft }}
                  />
                  <span
                    className="skin-dot"
                    style={{ backgroundColor: skin.vesselInnerColor }}
                  />
                  <span
                    className="skin-dot"
                    style={{ backgroundColor: skin.axisColor }}
                  />
                </div>
                <strong>{skin.name}</strong>
                <span>{skin.subtitle}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="settings-section">
          <h3>Âm thanh (Web Audio DSP · Không cần file ngoài)</h3>
          <div className="toggle-list">
            <label className="toggle-row">
              <div>
                <strong>Tắt toàn bộ âm thanh (Mute)</strong>
                <span>Tắt nhanh cả hiệu ứng chiến đấu (SFX) lẫn nhạc nền thích ứng.</span>
              </div>
              <input
                type="checkbox"
                checked={soundMuted}
                onChange={(e) => setSoundMuted(e.target.checked)}
              />
            </label>

            <div className="slider-group" style={{ margin: '4px 0' }}>
              <div className="slider-label-row">
                <label htmlFor="sfx-vol">Âm lượng Hiệu ứng (SFX)</label>
                <span className="mono-val">{Math.round(sfxVolume * 100)}%</span>
              </div>
              <input
                id="sfx-vol"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={sfxVolume}
                onChange={(e) => setSfxVolume(Number(e.target.value))}
              />
            </div>

            <div className="slider-group" style={{ margin: '4px 0' }}>
              <div className="slider-label-row">
                <label htmlFor="bgm-vol">Âm lượng Nhạc nền (BGM)</label>
                <span className="mono-val">{Math.round(bgmVolume * 100)}%</span>
              </div>
              <input
                id="bgm-vol"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={bgmVolume}
                onChange={(e) => setBgmVolume(Number(e.target.value))}
              />
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => soundEngine.playPlaceTower()}
              >
                ▶ Thử: Đặt tháp
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => soundEngine.playUpgrade()}
              >
                ▶ Thử: Nâng cấp
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => soundEngine.playVictory()}
              >
                ▶ Thử: Chiến thắng
              </button>
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h3>Tùy chọn Hiển thị</h3>
          <div className="toggle-list">
            <label className="toggle-row">
              <div>
                <strong>Chế độ Học thuật (Lưới Oxy & Công thức)</strong>
                <span>Hiện tọa độ điểm, khoảng cách d khi bắn và công thức tháp đang chọn.</span>
              </div>
              <input
                type="checkbox"
                checked={academicMode}
                onChange={(e) => setAcademicMode(e.target.checked)}
              />
            </label>

            <label className="toggle-row">
              <div>
                <strong>Hiển thị Bộ đếm FPS</strong>
                <span>Theo dõi tốc độ khung hình 3D WebGL theo thời gian thực.</span>
              </div>
              <input
                type="checkbox"
                checked={showFps}
                onChange={(e) => setShowFps(e.target.checked)}
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
