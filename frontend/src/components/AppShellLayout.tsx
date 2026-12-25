import type { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import Avatar from './Avatar.js';
import BrandLogo from './BrandLogo.js';
import { useTexts, type Texts } from '../i18n/index.js';

interface NavItem { path: string; icon: string; label: keyof Texts['nav']; }
const NAV_ITEMS: NavItem[] = [
  { path: '/',          icon: 'home',          label: 'home' },
  { path: '/contacts',  icon: 'contacts',      label: 'contacts' },
  { path: '/calendar',  icon: 'calendar_today', label: 'calendar' },
  { path: '/my-gifts',  icon: 'auto_awesome',  label: 'myGifts' },
];

interface ShellConfig {
  headerExtra?: ReactNode;
  /** Removes the main-content padding so a page can render edge-to-edge (e.g. a full-screen feed). */
  fullBleed?: boolean;
}

// AppShellLayout is mounted once by the Shell layout route (see App.tsx) so the
// bottom nav persists — and its active-tab animation can actually transition —
// across page navigation instead of remounting fresh on every route change.
// Individual pages reach up into it via this context to set per-page config.
const ShellConfigContext = createContext<((config: ShellConfig) => void) | null>(null);

export function useShellConfig(config: ShellConfig) {
  const setConfig = useContext(ShellConfigContext);
  const { fullBleed, headerExtra } = config;
  useEffect(() => {
    setConfig?.({ fullBleed, headerExtra });
    return () => setConfig?.({});
  }, [setConfig, fullBleed, headerExtra]);
}

interface Props {
  children: ReactNode;
}

export default function AppShellLayout({ children }: Props) {
  const t = useTexts();
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();
  const [me, setMe] = useState<{ display_name: string; gender: string | null; birth_date: string | null; avatar_mode: 'illustrated' | 'silhouette' | 'photo'; avatar_url: string | null } | null>(null);
  const [config, setConfig] = useState<ShellConfig>({});
  const { headerExtra, fullBleed } = config;

  useEffect(() => {
    api.userProfile.me().then(p => setMe({ display_name: p.display_name, gender: p.gender, birth_date: p.birth_date, avatar_mode: p.avatar_mode, avatar_url: p.avatar_url })).catch(() => {});
  }, []);

  function isActive(path: string | null) {
    if (!path) return false;
    if (path === '/') return location.pathname === '/';
    if (path === '/contacts') return /^\/(contacts?|groups)(\/|$)/.test(location.pathname);
    return location.pathname.startsWith(path);
  }
  const activeIndex = NAV_ITEMS.findIndex(item => isActive(item.path));

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="top-bar">
        <div className="top-bar-inner">
          <div className="top-bar-actions">
            {headerExtra}
            <button className="icon-btn" title={t.nav.notifications}>
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button className="icon-btn" onClick={signOut} title={t.nav.signOut}>
              <span className="material-symbols-outlined">logout</span>
            </button>
          </div>
          <div className="top-bar-brand">
            <button type="button" className="brand-home" onClick={() => navigate('/')}><BrandLogo /></button>
            <button className="top-bar-avatar-btn" onClick={() => navigate('/profile')} title={t.nav.myProfile}>
              <Avatar
                name={me?.display_name ?? '?'}
                gender={me?.gender}
                birthDate={me?.birth_date}
                avatarMode={me?.avatar_mode}
                avatarUrl={me?.avatar_url}
                size={40}
                className="top-bar-avatar"
              />
            </button>
          </div>
        </div>
      </header>

      {/* One nav: in the header on desktop, a tab bar on phones */}
      <nav className="nav" aria-label={t.nav.label}>
        <span
          className="nav-marker"
          style={{ transform: `translateX(calc(var(--forward) * ${100 * Math.max(activeIndex, 0)}%))`, opacity: activeIndex < 0 ? 0 : 1 }}
        />
        {NAV_ITEMS.map((item, i) => (
          <button
            key={item.label}
            type="button"
            className={`nav-item${i === activeIndex ? ' active' : ''}`}
            aria-current={i === activeIndex ? 'page' : undefined}
            onClick={() => navigate(item.path)}
          >
            <span className={`material-symbols-outlined${i === activeIndex ? ' icon-fill' : ''}`} aria-hidden="true">{item.icon}</span>
            {t.nav[item.label]}
          </button>
        ))}
      </nav>

      <div className="app-body">
        {/* Page content */}
        <main className={`main-content${fullBleed ? ' full-bleed' : ''}`}>
          <ShellConfigContext.Provider value={setConfig}>
            {/* No key here: remounting per path would re-run the profile check on every tab */}
            <div className="page-enter">{children}</div>
          </ShellConfigContext.Provider>
        </main>
      </div>
    </div>
  );
}
