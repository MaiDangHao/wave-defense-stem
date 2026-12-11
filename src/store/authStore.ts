import { create } from 'zustand';

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  createdAt: number;
}

interface StoredAccount extends AuthUser {
  passwordHash: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

const USERS_KEY = 'wave_defense_users_v1';
const SESSION_KEY = 'wave_defense_session_v1';

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(`wd_stem_salt::${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback for non-secure contexts
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = (hash * 31 + password.charCodeAt(i)) | 0;
  }
  return `fb_${Math.abs(hash)}`;
}

function loadAccounts(): StoredAccount[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: StoredAccount[]): void {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore quota errors
  }
}

function loadSessionUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

function saveSessionUser(user: AuthUser | null): void {
  try {
    if (!user) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    }
  } catch {
    // Ignore quota errors
  }
}

interface AuthStore {
  user: AuthUser | null;
  register: (payload: {
    username: string;
    displayName: string;
    email: string;
    password: string;
  }) => Promise<AuthResult>;
  login: (payload: { identifier: string; password: string }) => Promise<AuthResult>;
  updateDisplayName: (newName: string) => AuthResult;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: typeof window !== 'undefined' ? loadSessionUser() : null,

  register: async ({ username, displayName, email, password }) => {
    const cleanUser = username.trim();
    const cleanDisplay = displayName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(cleanUser)) {
      return {
        ok: false,
        error: 'Tên đăng nhập gồm 3–20 ký tự (chữ cái, số hoặc dấu gạch dưới _).',
      };
    }
    if (cleanDisplay.length < 2 || cleanDisplay.length > 28) {
      return { ok: false, error: 'Tên hiển thị cần từ 2 đến 28 ký tự.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Email không đúng định dạng.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Mật khẩu cần ít nhất 6 ký tự.' };
    }

    const accounts = loadAccounts();
    if (
      accounts.some((a) => a.username.toLowerCase() === cleanUser.toLowerCase())
    ) {
      return { ok: false, error: 'Tên đăng nhập đã tồn tại.' };
    }
    if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'Email này đã được đăng ký.' };
    }

    const passwordHash = await hashPassword(password);
    const newAccount: StoredAccount = {
      id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      username: cleanUser,
      displayName: cleanDisplay,
      email: cleanEmail,
      createdAt: Date.now(),
      passwordHash,
    };

    accounts.push(newAccount);
    saveAccounts(accounts);

    const sessionUser: AuthUser = {
      id: newAccount.id,
      username: newAccount.username,
      displayName: newAccount.displayName,
      email: newAccount.email,
      createdAt: newAccount.createdAt,
    };
    saveSessionUser(sessionUser);
    set({ user: sessionUser });
    return { ok: true };
  },

  login: async ({ identifier, password }) => {
    const cleanId = identifier.trim().toLowerCase();
    if (!cleanId || !password) {
      return { ok: false, error: 'Vui lòng nhập đầy đủ tài khoản và mật khẩu.' };
    }

    const accounts = loadAccounts();
    const found = accounts.find(
      (a) =>
        a.username.toLowerCase() === cleanId || a.email.toLowerCase() === cleanId
    );
    if (!found) {
      return { ok: false, error: 'Không tìm thấy tài khoản này.' };
    }

    const passwordHash = await hashPassword(password);
    if (found.passwordHash !== passwordHash) {
      return { ok: false, error: 'Mật khẩu không chính xác.' };
    }

    const sessionUser: AuthUser = {
      id: found.id,
      username: found.username,
      displayName: found.displayName,
      email: found.email,
      createdAt: found.createdAt,
    };
    saveSessionUser(sessionUser);
    set({ user: sessionUser });
    return { ok: true };
  },

  updateDisplayName: (newName) => {
    const clean = newName.trim();
    if (clean.length < 2 || clean.length > 28) {
      return { ok: false, error: 'Tên hiển thị cần từ 2 đến 28 ký tự.' };
    }
    const current = loadSessionUser();
    if (!current) return { ok: false, error: 'Bạn cần đăng nhập để đổi tên.' };
    const updated: AuthUser = { ...current, displayName: clean };
    const accounts = loadAccounts().map((a) =>
      a.id === current.id ? { ...a, displayName: clean } : a
    );
    saveAccounts(accounts);
    saveSessionUser(updated);
    set({ user: updated });
    return { ok: true };
  },

  logout: () => {
    saveSessionUser(null);
    set({ user: null });
  },
}));
