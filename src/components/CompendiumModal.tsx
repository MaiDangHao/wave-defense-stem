import { useEffect, useState } from 'react';
import { ENEMY_DEFINITIONS } from '../data/enemies';
import { TOWER_DEFINITIONS, TOWER_ORDER } from '../data/towers';

interface CompendiumModalProps {
  onClose: () => void;
}

export function CompendiumModal({ onClose }: CompendiumModalProps) {
  const [tab, setTab] = useState<'biology' | 'math' | 'lab'>('biology');
  const [labA, setLabA] = useState(1);
  const [labB, setLabB] = useState(-1);
  const [labR, setLabR] = useState(3);
  const [labX, setLabX] = useState(3);
  const [labY, setLabY] = useState(1);

  const labDx = labX - labA;
  const labDy = labY - labB;
  const labDistSq = labDx * labDx + labDy * labDy;
  const labDist = Math.sqrt(labDistSq);
  const labInside = labDistSq <= labR * labR;
  const labArea = Math.PI * labR * labR;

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
          <button
            type="button"
            className={`tab-btn ${tab === 'lab' ? 'is-active' : ''}`}
            onClick={() => setTab('lab')}
          >
            🧪 Phòng Lab Tương Tác Oxy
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
            <h3 className="comp-subhead">
              So sánh Miễn dịch Bẩm sinh vs Miễn dịch Thích ứng
            </h3>
            <div className="knowledge-grid" style={{ marginBottom: 8 }}>
              <div className="knowledge-box bio-box">
                <span className="k-tag">🛡️ MIỄN DỊCH BẨM SINH (KHÔNG ĐẶC HIỆU)</span>
                <p>
                  Phản ứng tức thì ngay khi mầm bệnh xâm nhập. Đại diện trong game:{' '}
                  <strong>Đại thực bào</strong> (thực bào Vi khuẩn) và{' '}
                  <strong>Tiếp viện Bạch cầu</strong> chặn đường.
                </p>
              </div>
              <div className="knowledge-box math-box">
                <span className="k-tag">🎯 MIỄN DỊCH THÍCH ỨNG (ĐẶC HIỆU)</span>
                <p>
                  Nhận diện chính xác từng kháng nguyên &amp; tạo <strong>Trí nhớ miễn dịch</strong>{' '}
                  (nguyên lý Vắc-xin). Đại diện: <strong>Tế bào B</strong> (kháng thể) và{' '}
                  <strong>Tế bào T / Hero T-Cyto</strong> (CD8+).
                </p>
              </div>
            </div>
          </div>
        ) : tab === 'math' ? (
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
                  d ≤ R và |∠(v⃗, u⃗_α)| ≤ θ / 2 · Diện tích S = πR² · (θ / 360°)
                </div>
                <p>
                  Tầm bắn xa hơn hình tròn nhưng tập trung trong góc mở θ quanh hướng α. Xoay α
                  dọc theo trục đường đi dài để khóa Virus lâu nhất.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="compendium-scroll">
            <div className="comp-item" style={{ marginBottom: 12 }}>
              <strong>🧪 Thí nghiệm Hình tròn Tầm bắn &amp; Khoảng cách Euclidean</strong>
              <p style={{ marginTop: 4 }}>
                Kéo các thanh trượt để đổi tọa độ tâm tháp <strong>I(a, b)</strong>, bán kính{' '}
                <strong>R</strong> và vị trí mầm bệnh <strong>M(x, y)</strong>, xem hệ thức Toán
                học thay đổi trực tiếp:
              </p>

              <div className="lab-sliders-grid">
                <label className="slider-group">
                  <div className="slider-label-row">
                    <span>Tâm tháp a (Ox)</span>
                    <span className="mono-val">{labA}</span>
                  </div>
                  <input
                    type="range"
                    min={-6}
                    max={6}
                    step={1}
                    value={labA}
                    onChange={(e) => setLabA(Number(e.target.value))}
                  />
                </label>

                <label className="slider-group">
                  <div className="slider-label-row">
                    <span>Tâm tháp b (Oy)</span>
                    <span className="mono-val">{labB}</span>
                  </div>
                  <input
                    type="range"
                    min={-4}
                    max={4}
                    step={1}
                    value={labB}
                    onChange={(e) => setLabB(Number(e.target.value))}
                  />
                </label>

                <label className="slider-group">
                  <div className="slider-label-row">
                    <span>Bán kính R</span>
                    <span className="mono-val">{labR}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    step={0.5}
                    value={labR}
                    onChange={(e) => setLabR(Number(e.target.value))}
                  />
                </label>

                <label className="slider-group">
                  <div className="slider-label-row">
                    <span>Mầm bệnh x</span>
                    <span className="mono-val">{labX}</span>
                  </div>
                  <input
                    type="range"
                    min={-8}
                    max={8}
                    step={1}
                    value={labX}
                    onChange={(e) => setLabX(Number(e.target.value))}
                  />
                </label>

                <label className="slider-group">
                  <div className="slider-label-row">
                    <span>Mầm bệnh y</span>
                    <span className="mono-val">{labY}</span>
                  </div>
                  <input
                    type="range"
                    min={-5}
                    max={5}
                    step={1}
                    value={labY}
                    onChange={(e) => setLabY(Number(e.target.value))}
                  />
                </label>
              </div>

              <div className="formula-box" style={{ marginTop: 10 }}>
                d(I, M) = √(({labX} − ({labA}))² + ({labY} − ({labB}))²) = √({labDx * labDx} +{' '}
                {labDy * labDy}) = √{labDistSq} ≈ <strong>{labDist.toFixed(2)}</strong>
                {'  |  '}
                R = <strong>{labR}</strong> (R² = {(labR * labR).toFixed(2)})
                {'  |  '}
                Diện tích S = πR² ≈ <strong>{labArea.toFixed(2)}</strong>
              </div>

              <div
                className={`quiz-feedback ${labInside ? 'is-ok' : 'is-bad'}`}
                style={{ marginTop: 8 }}
              >
                <strong>
                  {labInside
                    ? `✓ TRÚNG MỤC TIÊU! Vì d = ${labDist.toFixed(2)} ≤ R = ${labR} nên M(${labX}, ${labY}) nằm trong vùng phủ hình tròn.`
                    : `✕ NGOÀI TẦM BẮN! Vì d = ${labDist.toFixed(2)} > R = ${labR} nên cần nâng cấp tăng R hoặc dời tâm tháp gần M hơn.`}
                </strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
