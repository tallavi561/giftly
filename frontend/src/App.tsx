import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { useEffect, useState, type ReactNode } from 'react';
import { api, ApiError } from './lib/api.js';
import {
  forgetReturnPath, rememberReturnPath, LOGIN_PATH, NEW_PASSWORD_PATH, SETUP_PATH,
} from './lib/returnPath.js';
import LoginPage from './pages/LoginPage.js';
import NewPasswordPage from './pages/NewPasswordPage.js';
import HomePage from './pages/HomePage.js';
import ContactsListPage from './pages/ContactsListPage.js';
import ContactPage from './pages/ContactPage.js';
import FindGiftPage from './pages/FindGiftPage.js';
import SetupPage from './pages/SetupPage.js';
import ApproveRequestPage from './pages/ApproveRequestPage.js';
import ProfilePage from './pages/ProfilePage.js';
import MyGiftsPage from './pages/MyGiftsPage.js';
import CalendarPage from './pages/CalendarPage.js';
import GroupsPage from './pages/GroupsPage.js';
import GroupDetailPage from './pages/GroupDetailPage.js';
import JoinPage from './pages/JoinPage.js';
import AppShellLayout from './components/AppShellLayout.js';
import { useTexts } from './i18n/index.js';

// Sends to a step that has to come first, and remembers the page to come back to.
function RedirectVia({ to }: { to: string }) {
  const { pathname, search } = useLocation();
  const { lastUserId } = useAuth();
  useEffect(() => {
    rememberReturnPath(pathname + search, lastUserId);
  }, [pathname, search, lastUserId]);
  return <Navigate to={to} replace />;
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const t = useTexts();
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">{t.common.loading}</div>;
  return user ? <>{children}</> : <RedirectVia to={LOGIN_PATH} />;
}

function SetupGuard({ children }: { children: ReactNode }) {
  const t = useTexts();
  const { user, loading } = useAuth();
  const [status, setStatus] = useState<'checking' | 'has-profile' | 'no-profile' | 'error'>('checking');

  useEffect(() => {
    if (!user || loading) return; // while loading, the address may still lead elsewhere
    let left = false;
    setStatus('checking');
    api.userProfile.me()
      .then(() => {
        if (left) return;
        forgetReturnPath(); // signed in and set up: arrived
        setStatus('has-profile');
      })
      .catch(err => {
        if (left) return;
        setStatus(err instanceof ApiError && err.status === 404 ? 'no-profile' : 'error');
      });
    return () => { left = true; };
  }, [user, loading]);

  if (loading) return <div className="loading">{t.common.loading}</div>;
  if (!user) return <RedirectVia to={LOGIN_PATH} />;
  if (status === 'checking') return <div className="loading">{t.common.loading}</div>;
  if (status === 'error') {
    return (
      <div className="loading">
        <p>{t.app.serverError}</p>
        <button type="button" onClick={() => window.location.reload()}>{t.app.retry}</button>
      </div>
    );
  }
  if (status === 'no-profile') return <RedirectVia to={SETUP_PATH} />;
  return <>{children}</>;
}

// Mounted once for every route that lives inside the app shell, so the shell
// (bottom nav, top bar, avatar fetch) persists across navigation instead of
// remounting fresh per page — that's what lets the bottom-nav active-tab
// animation actually transition, and avoids refetching the avatar on every click.
function Shell() {
  return (
    <AppShellLayout>
      <Outlet />
    </AppShellLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path={LOGIN_PATH} element={<LoginPage />} />
        <Route path={NEW_PASSWORD_PATH} element={<NewPasswordPage />} />
        <Route path={SETUP_PATH} element={<ProtectedRoute><SetupPage /></ProtectedRoute>} />
        <Route path="/approve-request" element={<ApproveRequestPage />} />
        <Route element={<Shell />}>
          <Route path="/" element={<SetupGuard><HomePage /></SetupGuard>} />
          <Route path="/contacts" element={<SetupGuard><ContactsListPage /></SetupGuard>} />
          <Route path="/contact/:id" element={<SetupGuard><ContactPage /></SetupGuard>} />
          <Route path="/contact/:id/find-gift" element={<SetupGuard><FindGiftPage /></SetupGuard>} />
          <Route path="/profile" element={<SetupGuard><ProfilePage /></SetupGuard>} />
          <Route path="/my-gifts" element={<SetupGuard><MyGiftsPage /></SetupGuard>} />
          <Route path="/calendar" element={<SetupGuard><CalendarPage /></SetupGuard>} />
          <Route path="/groups" element={<SetupGuard><GroupsPage /></SetupGuard>} />
          <Route path="/groups/:id" element={<SetupGuard><GroupDetailPage /></SetupGuard>} />
          <Route path="/join/:token" element={<SetupGuard><JoinPage /></SetupGuard>} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
