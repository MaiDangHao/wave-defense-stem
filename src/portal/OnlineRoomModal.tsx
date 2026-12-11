import { useEffect, useState } from 'react';
import { getMapById, type MapId } from '../data/map';
import type { GameMode } from '../game/types';
import {
  createOnlineRoom,
  fetchOnlineRoom,
  type OnlineRoomInfo,
} from '../network/onlineApi';
import { useAuthStore } from '../store/authStore';
import { useSettingsStore } from '../store/settingsStore';

interface OnlineRoomModalProps {
  onStartRoomMatch: (roomCode: string, mapId: MapId, mode: GameMode) => void;
  onClose: () => void;
}

export function OnlineRoomModal({
  onStartRoomMatch,
  onClose,
}: OnlineRoomModalProps) {
  const user = useAuthStore((s) => s.user);
  const selectedMapId = useSettingsStore((s) => s.selectedMapId);
  const playerName = user?.displayName ?? 'Chỉ Huy Khách';

  const [joinCode, setJoinCode] = useState('');
  const [room, setRoom] = useState<OnlineRoomInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Auto-refresh room players every 3s while in Online Lobby
  const activeCode = room?.code ?? null;
  useEffect(() => {
    if (!activeCode) return;
    const timer = window.setInterval(() => {
      void fetchOnlineRoom(activeCode).then((updated) => {
        if (updated) setRoom(updated);
      });
    }, 3000);
    return () => window.clearInterval(timer);
  }, [activeCode]);

  const handleCreate = async () => {
    setError(null);
    const created = await createOnlineRoom(playerName, selectedMapId, 'campaign');
    setRoom(created);
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const found = await fetchOnlineRoom(joinCode, playerName);
    if (!found) {
      setError('Không tìm thấy mã phòng 6 ký tự này.');
      return;
    }
    setRoom(found);
  };

  const handleCopy = async () => {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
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
            <span className="badge-stem">PHÒNG ĐẤU ĐIỂM ONLINE · MÃ 6 KÝ TỰ</span>
            <h2 className="modal-title" style={{ marginBottom: 4 }}>
              Thi Điểm Cùng Bạn Bè
            </h2>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        {!room ? (
          <div className="room-entry-grid">
            <div className="comp-item">
              <strong>Tạo phòng mới</strong>
              <p>
                Tạo mã phòng 6 ký tự cho bản đồ{' '}
                <strong>{getMapById(selectedMapId).name}</strong> rồi gửi cho bạn bè cùng
                thi Điểm STEM.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={handleCreate}
              >
                + Tạo Phòng 6 Ký Tự
              </button>
            </div>

            <form className="comp-item" onSubmit={handleJoin}>
              <strong>Vào phòng bằng mã</strong>
              <p>Nhập mã phòng 6 ký tự bạn bè chia sẻ để vào cùng bản đồ thi điểm.</p>
              <input
                type="text"
                maxLength={6}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="VD: OX7K2B"
                className="room-code-input"
              />
              {error && <div className="auth-error" style={{ marginTop: 8 }}>{error}</div>}
              <button
                type="submit"
                className="btn btn-quiz btn-lg"
                disabled={joinCode.trim().length !== 6}
              >
                Vào Phòng
              </button>
            </form>
          </div>
        ) : (
          <div className="room-lobby-box">
            <div className="room-code-hero">
              <div>
                <span className="stat-label">MÃ PHÒNG</span>
                <div className="room-code-big">{room.code}</div>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCopy}
              >
                {copied ? '✓ Đã sao chép' : 'Sao chép mã'}
              </button>
            </div>

            <p className="modal-desc" style={{ marginBottom: 10 }}>
              Bản đồ: <strong>{getMapById(room.mapId).name}</strong> · Chủ phòng:{' '}
              <strong>{room.hostName}</strong> ·{' '}
              {room.isOnlineServer ? (
                <span style={{ color: '#4ade80', fontWeight: 700 }}>
                  ● Đã kết nối Server Online
                </span>
              ) : (
                <span style={{ color: '#fda4af', fontWeight: 700 }}>
                  ⚠️ Bạn đang ở Localhost — hãy mở link https://wave-defense-stem.dangtrung78.workers.dev để tạo phòng chơi với bạn bè!
                </span>
              )}
            </p>

            <div className="comp-item" style={{ marginBottom: 14 }}>
              <strong>Bảng điểm trong phòng ({room.players.length} người)</strong>
              <ul className="room-player-list">
                {room.players.map((p, i) => (
                  <li key={`${p.displayName}_${i}`}>
                    <span>
                      #{i + 1} <strong>{p.displayName}</strong>
                    </span>
                    <span className="mono-val">
                      {p.score.toLocaleString()} điểm · Wave {p.waveReached}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="end-actions-row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setRoom(null)}
              >
                Đổi phòng khác
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onStartRoomMatch(room.code, room.mapId, room.mode)}
              >
                ▶ Vào Trận Thi Điểm
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
