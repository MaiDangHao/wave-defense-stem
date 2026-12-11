import { useEffect, useState } from 'react';
import { ENEMY_DEFINITIONS } from '../data/enemies';
import { TOWER_DEFINITIONS, TOWER_ORDER } from '../data/towers';

interface CompendiumModalProps {
  onClose: () => void;
}

export function CompendiumModal({ onClose }: CompendiumModalProps) {
  const [tab, setTab] = useState<'biology' | 'math'>('biology');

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
            <span className="badge-stem">SỔ TAY TRI THỨC STEM</span>
            <h2 className="modal-title" style={{ marginBottom: 4 }}>
              Từ Điển Miễn Dịch & Hình Học Oxy
            </h2>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="tab-strip">
          <button
            type="button"
            className={`tab-btn ${tab === 'biology' ? 'is-active' : ''}`}
            onClick={() => setTab('biology')}
          >
            Sinh học: Tế bào & Mầm bệnh
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'math' ? 'is-active' : ''}`}
            onClick={() => setTab('math')}
          >
            Toán học: Tọa độ Oxy & Công thức
          </button>
        </div>

        {tab === 'biology' ? (
          <div className="compendium-scroll">
            <h3 className="comp-subhead">Đội hình Miễn dịch (3 Tháp + Hero T-Cyto)</h3>
            <div className="comp-grid">
              {TOWER_ORDER.map((type) => {
                const def = TOWER_DEFINITIONS[type];
                return (
                  <div key={type} className="comp-item">
                    <div className="tower-card-top">
                      <span
                        className="tower-swatch"
                        style={{ backgroundColor: def.color }}
                      />
                      <strong>{def.name}</strong>
                      <span className="tower-cost">{def.levels[0].cost} ATP</span>
                    </div>
                    <p>{def.biologyRole}</p>
                    <small>
                      Khắc mạnh:{' '}
                      <strong>{ENEMY_DEFINITIONS[def.strongAgainst].name}</strong>
                    </small>
                  </div>
                );
              })}

              <div
                className="comp-item"
                style={{ borderColor: 'rgba(244, 63, 94, 0.5)' }}
              >
                <div className="tower-card-top">
                  <span
                    className="tower-swatch"
                    style={{ backgroundColor: '#f43f5e' }}
                  />
                  <strong style={{ color: '#fda4af' }}>Đại Tướng T-Cyto</strong>
                  <span className="tower-cost" style={{ color: '#fda4af' }}>HERO · 450 HP</span>
                </div>
                <p>
                  Tế bào T gây độc (CD8+) điều khiển tự do bằng phím H: chặn mầm bệnh trên
                  đường đi, tự hồi máu khi rời giao tranh và tung Sóng Diệt Virus.
                </p>
                <small>
                  Khắc mạnh: <strong>Virus (×1.55) &amp; Chặn đường</strong>
                </small>
              </div>
            </div>

            <h3 className="comp-subhead">3 Mầm bệnh + Siêu mầm bệnh</h3>
            <div className="comp-grid">
              {(['bacteria', 'virus', 'toxin', 'boss'] as const).map((type) => {
                const def = ENEMY_DEFINITIONS[type];
                return (
                  <div key={type} className="comp-item">
                    <div className="tower-card-top">
                      <span
                        className="tower-swatch"
                        style={{ backgroundColor: def.color }}
                      />
                      <strong>{def.name}</strong>
                      <span className="coord-chip">HP {def.maxHp}</span>
                    </div>
                    <p>{def.biologySummary}</p>
                    <small>
                      Khắc chế bởi:{' '}
                      <strong>{TOWER_DEFINITIONS[def.counteredBy].name}</strong>
                    </small>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="compendium-scroll">
            <div className="math-doc-list">
              <div className="comp-item">
                <strong>1. Hệ trục tọa độ Oxy trên không gian 3D</strong>
                <div className="formula-box">x ∈ [−10, 10], y ∈ [−6, 6] · Gốc O(0, 0) ở tâm bản đồ</div>
                <p>
                  Trục Ox hướng sang phải, trục Oy hướng lên trên đúng chuẩn Toán học phổ thông.
                  Các khúc cua của mạch máu đều nằm tại tọa độ nguyên dễ đọc.
                </p>
              </div>
              <div className="comp-item">
                <strong>2. Đại thực bào — Miền hình tròn & Khoảng cách Euclidean</strong>
                <div className="formula-box">
                  d = √((x − a)² + (y − b)²) ≤ R ⇔ (x − a)² + (y − b)² ≤ R²
                </div>
                <p>
                  Đặt tâm (a, b) tại góc cua giúp một hình tròn phủ đồng thời cả hai đoạn mạch máu.
                </p>
              </div>
              <div className="comp-item">
                <strong>3. Tế bào B — Quỹ đạo Đường thẳng & Parabol xoay góc α</strong>
                <div className="formula-box">
                  v(u) = k · u · (u − L) · 0.45, với u ∈ [0, L]
                </div>
                <p>
                  Khi k = 0, kháng thể bay thẳng dọc hướng α. Khi k ≠ 0, cung parabol uốn cong để
                  quét xuyên nhiều mầm bệnh ôm theo khúc cua.
                </p>
              </div>
              <div className="comp-item">
                <strong>4. Tế bào T — Vùng hình quạt tròn (Circular Sector)</strong>
                <div className="formula-box">
                  d ≤ R và |∠(v⃗, u⃗_α)| ≤ θ / 2
                </div>
                <p>
                  Tầm bắn xa hơn hình tròn nhưng tập trung trong góc mở θ quanh hướng α. Xoay α
                  dọc theo trục đường đi dài để khóa Virus lâu nhất.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
