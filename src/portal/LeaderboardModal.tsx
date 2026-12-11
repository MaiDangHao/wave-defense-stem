import { useEffect, useState } from 'react';
import {
  fetchLeaderboard,
  getRankTier,
  type LeaderboardEntry,
} from '../network/onlineApi';
import { useAuthStore } from '../store/authStore';

interface LeaderboardModalProps {
  onClose: () => void;
}

export function LeaderboardModal({ onClose }: LeaderboardModalProps) {
  const user = useAuthStore((s) => s.user);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [source, setSource] = useState<'online' | 'local'>('local');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void fetchLeaderboard().then((res) => {
      if (!active) return;
      setEntries(res.entries);
      setSource(res.source);
      setLoading(false);
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      active = false;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const myUserId = user?.id ?? 'guest';
  const myRow = entries.find((e) => e.userId === myUserId) ?? null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card modal-wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-title-row">
          <div>
            <span className="badge-stem">
              BẢNG XẾP HẠNG CHỈ HUY ·{' '}
              {source === 'online' ? 'ONLINE SERVER' : 'CHẾ ĐỘ CỤC BỘ'}
            </span>
            <h2 className="modal-title" style={{ marginBottom: 4 }}>
              Top Cao Thủ Thành Trì Tri Thức
            </h2>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        {loading ? (
          <p className="modal-desc">Đang tải bảng xếp hạng...</p>
        ) : (
          <div className="lb-table-wrap">
            <table className="lb-table">
              <thead>
                <tr>
                  <th>Hạng</th>
                  <th>Chỉ huy</th>
                  <th>Bậc Rank</th>
                  <th>Điểm STEM</th>
                  <th>Sao</th>
                  <th>Wave Max</th>
                </tr>
              </thead>
              <tbody>
                {entries.slice(0, 30).map((row) => {
                  const tier = getRankTier(row.score);
                  const isMe = row.userId === myUserId;
                  return (
                    <tr key={row.userId} className={isMe ? 'lb-row-me' : ''}>
                      <td className="lb-rank">
                        {row.rank === 1
                          ? '🥇'
                          : row.rank === 2
                            ? '🥈'
                            : row.rank === 3
                              ? '🥉'
                              : `#${row.rank}`}
                      </td>
                      <td>
                        <strong>{row.displayName}</strong>
                        <span className="lb-sub"> @{row.username}</span>
                      </td>
                      <td>
                        <span
                          className="rank-tier-pill"
                          style={{ color: tier.color, background: tier.badgeBg }}
                        >
                          {tier.name}
                        </span>
                      </td>
                      <td className="lb-score">{row.score.toLocaleString()}</td>
                      <td style={{ color: '#facc15' }}>★ {row.stars}</td>
                      <td>W.{row.bestWave}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="lb-footer">
          {myRow ? (
            <span>
              Hạng hiện tại của bạn: <strong>#{myRow.rank}</strong> ·{' '}
              <strong>{myRow.score.toLocaleString()} điểm</strong> (
              {getRankTier(myRow.score).name})
            </span>
          ) : (
            <span>
              Hoàn thành 1 trận đấu để ghi danh lên Bảng Xếp Hạng Chỉ Huy!
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
