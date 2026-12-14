import { useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { LOGO_PATH } from '../scene/spriteTextures';
import {
  enterFullscreenLandscape,
  isFullscreenActive,
} from '../utils/fullscreenLandscape';

function detectMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const smallSide = Math.min(window.innerWidth, window.innerHeight) <= 768;
  return coarse || smallSide;
}

function supportsNativeFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  return Boolean(el.requestFullscreen || el.webkitRequestFullscreen);
}

/**
 * Enforces Mobile Fullscreen + Landscape orientation immediately upon visiting the web:
 * 1. If mobile is in Portrait -> strictly blocks with Rotate-to-Landscape screen + Fullscreen/Lock button.
 * 2. If mobile is in Landscape & browser supports Fullscreen but hasn't entered yet -> shows 1-tap Fullscreen Entry Gate.
 */
export function PortraitLockOverlay() {
  const [isMobile, setIsMobile] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fsGateDismissed, setFsGateDismissed] = useState(false);
  const [statusHint, setStatusHint] = useState<string | null>(null);

  useEffect(() => {
    const check = () => {
      const mobile = detectMobileDevice();
      const portrait = window.innerHeight > window.innerWidth;
      setIsMobile(mobile);
      setIsPortrait(portrait);
      setIsFullscreen(isFullscreenActive());
      if (!portrait) {
        setStatusHint(null);
      }
    };
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    document.addEventListener('fullscreenchange', check);
    document.addEventListener('webkitfullscreenchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
      document.removeEventListener('fullscreenchange', check);
      document.removeEventListener('webkitfullscreenchange', check);
    };
  }, []);

  if (!isMobile) return null;

  const handleEnterFullscreenAndLock = async () => {
    soundEngine.unlock();
    setStatusHint(null);
    const res = await enterFullscreenLandscape();
    setIsFullscreen(res.fullscreen);

    if (isPortrait && !res.orientationLocked) {
      setStatusHint(
        'Trình duyệt của bạn (iPhone/Safari hoặc mở trong Zalo) chặn tự xoay ngang. Hãy tắt Khóa xoay màn hình trên máy rồi xoay ngang điện thoại!'
      );
      return;
    }

    // If already landscape, close the fullscreen entry gate even if iOS doesn't support Fullscreen API
    if (!isPortrait) {
      setFsGateDismissed(true);
    }
  };

  // 1. Strictly enforce Landscape when Mobile is held in Portrait
  if (isPortrait) {
    return (
      <div className="portrait-lock-overlay" role="dialog" aria-modal="true">
        <div className="portrait-lock-card">
          <img
            src={LOGO_PATH}
            alt="Thành Trì Tri Thức 3D"
            className="portrait-lock-logo"
          />
          <div className="phone-rotate-anim" aria-hidden="true">
            <div className="phone-outline">
              <div className="phone-screen-glow" />
            </div>
            <span className="rotate-arrow">↻</span>
          </div>
          <h2>Xoay Ngang Điện Thoại Để Chơi!</h2>
          <p>
            <strong>Wave Defense: Thành Trì Tri Thức 3D</strong> yêu cầu chế độ{' '}
            <strong>Toàn Màn Hình Ngang (Landscape)</strong> trên thiết bị di động.
          </p>

          <button
            type="button"
            className="btn btn-primary btn-lg game-cta-shine"
            style={{ width: '100%' }}
            onClick={() => void handleEnterFullscreenAndLock()}
          >
            ⛶ Mở Toàn Màn Hình &amp; Xoay Ngang
          </button>

          {statusHint && (
            <div
              className="quiz-feedback is-bad"
              style={{ textAlign: 'left', fontSize: 12 }}
            >
              {statusHint}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. Mobile is already Landscape -> prompt 1-tap Fullscreen Entry Gate on first visit (Android Chrome etc.)
  if (!isFullscreen && !fsGateDismissed && supportsNativeFullscreen()) {
    return (
      <div className="portrait-lock-overlay" role="dialog" aria-modal="true">
        <div className="portrait-lock-card portrait-lock-card-landscape">
          <img
            src={LOGO_PATH}
            alt="Thành Trì Tri Thức 3D"
            className="portrait-lock-logo"
            style={{ height: 64 }}
          />
          <div>
            <h2 style={{ fontSize: 19, marginBottom: 6 }}>
              Sẵn Sàng Vào Chiến Trường 3D!
            </h2>
            <p style={{ marginBottom: 14 }}>
              Chạm nút bên dưới để <strong>mở Toàn Màn Hình (Fullscreen)</strong> và khóa chế độ
              chơi ngang mượt mà nhất.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-lg game-cta-shine"
              style={{ width: '100%' }}
              onClick={() => void handleEnterFullscreenAndLock()}
            >
              ⛶ Vào Toàn Màn Hình &amp; Bắt Đầu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
