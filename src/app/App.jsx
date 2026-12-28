import { Component, createContext, useContext, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import { ErrorState, Loading } from '../components/ui/index.jsx';
import { useAsync } from '../hooks/index.js';
import { loadCatalog } from '../services/catalog.js';
import Dashboard from '../pages/Dashboard.jsx';
import Welcome from '../pages/Welcome.jsx';
import Login from '../pages/Login.jsx';
import Explore from '../pages/Explore.jsx';
import MyLearning from '../pages/MyLearning.jsx';
import CourseDetails from '../pages/CourseDetails.jsx';
import Lesson from '../pages/Lesson.jsx';
import Quiz from '../pages/Quiz.jsx';
import Downloads from '../pages/Downloads.jsx';
import Assistant from '../pages/Assistant.jsx';
import Settings from '../pages/Settings.jsx';
import NotFound from '../pages/NotFound.jsx';

const CatalogContext = createContext([]);
const AuthContext = createContext(null);
export const useCatalog = () => useContext(CatalogContext);
export const useAuth = () => useContext(AuthContext);

class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return <ErrorState title="Something went wrong on this screen" message={this.state.error.message} onRetry={() => this.setState({ error: null })} />;
  }
}

function Protected({ children }) {
  const auth = useAuth();
  const location = useLocation();
  if (!auth?.user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <AppLayout>{children}</AppLayout>;
}

export default function App() {
  const catalog = useAsync(loadCatalog, []);
  const { pathname } = useLocation();
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    try {
      const guest = sessionStorage.getItem('learnloop-guest');
      if (guest === 'yes') {
        setUser({ type: 'guest', name: 'Guest learner' });
        setAuthLoading(false);
        return () => { active = false; };
      }
    } catch { /* session storage is optional */ }
    fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store' })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (active) setUser(data?.user ? { ...data.user, type: 'google' } : null); })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setAuthLoading(false); });
    return () => { active = false; };
  }, []);

  const loginGuest = () => {
    try { sessionStorage.setItem('learnloop-guest', 'yes'); } catch { /* guest mode remains available in memory */ }
    setUser({ type: 'guest', name: 'Guest learner' });
  };
  const loginGoogle = async (credential) => {
    const response = await fetch('/api/auth/google', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ credential }) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.user) throw new Error(data.error || 'Google sign-in could not be completed.');
    try { sessionStorage.removeItem('learnloop-guest'); } catch { /* ignored */ }
    setUser({ ...data.user, type: 'google' });
  };
  const logout = async () => {
    try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }); } catch { /* clear local state regardless */ }
    try { sessionStorage.removeItem('learnloop-guest'); sessionStorage.removeItem('learnloop-agent'); } catch { /* ignored */ }
    setUser(null);
  };
  const auth = { user, loading: authLoading, loginGuest, loginGoogle, logout };

  if (catalog.loading || authLoading) return <Loading label="Preparing your learning space" fullScreen />;

  return (
    <AuthContext.Provider value={auth}>
      <CatalogContext.Provider value={catalog.data || []}>
        <ErrorBoundary key={pathname}>
          <Routes>
            <Route path="/" element={<Welcome />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
            <Route path="/explore" element={<Protected><Explore /></Protected>} />
            <Route path="/learning" element={<Protected><MyLearning /></Protected>} />
            <Route path="/courses/:courseId" element={<Protected><CourseDetails /></Protected>} />
            <Route path="/courses/:courseId/lessons/:lessonId" element={<Protected><Lesson key={pathname} /></Protected>} />
            <Route path="/courses/:courseId/lessons/:lessonId/quiz" element={<Protected><Quiz key={pathname} /></Protected>} />
            <Route path="/downloads" element={<Protected><Downloads /></Protected>} />
            <Route path="/assistant" element={<Protected><Assistant /></Protected>} />
            <Route path="/settings" element={<Protected><Settings /></Protected>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </CatalogContext.Provider>
    </AuthContext.Provider>
  );
}
