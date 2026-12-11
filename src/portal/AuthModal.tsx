import { useEffect, useState } from 'react';
import { LOGO_PATH } from '../scene/spriteTextures';
import { useAuthStore } from '../store/authStore';

interface AuthModalProps {
  initialTab?: 'login' | 'register';
  onSuccess: () => void;
  onClose: () => void;
}

export function AuthModal({
  initialTab = 'login',
  onSuccess,
  onClose,
}: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (tab === 'login') {
        const res = await login({ identifier, password });
        if (!res.ok) {
          setError(res.error ?? 'Đăng nhập thất bại.');
          return;
        }
        onSuccess();
      } else {
        if (password !== confirmPassword) {
          setError('Mật khẩu xác nhận không khớp.');
          return;
        }
        const res = await register({
          username,
          displayName,
          email,
          password,
        });
        if (!res.ok) {
          setError(res.error ?? 'Đăng ký thất bại.');
          return;
        }
        onSuccess();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card auth-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="auth-header">
          <img src={LOGO_PATH} alt="Thành Trì Tri Thức 3D" className="auth-logo" />
          <button
            type="button"
            className="btn btn-ghost auth-close"
            onClick={onClose}
            title="Đóng"
          >
            ✕
          </button>
        </div>

        <div className="tab-strip">
          <button
            type="button"
            className={`tab-btn ${tab === 'login' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('login');
              setError(null);
            }}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'register' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('register');
              setError(null);
            }}
          >
            Đăng ký tài khoản
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {tab === 'login' ? (
            <>
              <label className="auth-field">
                <span>Tên đăng nhập hoặc Email</span>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="VD: chihuy01 hoặc email@domain.com"
                  autoComplete="username"
                  required
                />
              </label>

              <label className="auth-field">
                <span>Mật khẩu</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  autoComplete="current-password"
                  required
                />
              </label>
            </>
          ) : (
            <>
              <div className="auth-row-2">
                <label className="auth-field">
                  <span>Tên đăng nhập</span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="VD: chihuy_stem"
                    autoComplete="username"
                    required
                  />
                </label>

                <label className="auth-field">
                  <span>Tên hiển thị</span>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="VD: Chỉ Huy Minh"
                    required
                  />
                </label>
              </div>

              <label className="auth-field">
                <span>Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="VD: minh@example.com"
                  autoComplete="email"
                  required
                />
              </label>

              <div className="auth-row-2">
                <label className="auth-field">
                  <span>Mật khẩu (≥ 6 ký tự)</span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    required
                  />
                </label>

                <label className="auth-field">
                  <span>Xác nhận mật khẩu</span>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    required
                  />
                </label>
              </div>
            </>
          )}

          {error && <div className="auth-error">{error}</div>}

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={submitting}
          >
            {submitting
              ? 'Đang xử lý...'
              : tab === 'login'
                ? 'Đăng nhập vào Thành Trì'
                : 'Tạo tài khoản & Bắt đầu'}
          </button>
        </form>
      </div>
    </div>
  );
}
