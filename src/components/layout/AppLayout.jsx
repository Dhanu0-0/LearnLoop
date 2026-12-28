import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BookOpen, Compass, Download, House, LogOut, MessageSquareText, PanelLeft, Settings, Wifi, WifiOff } from 'lucide-react';
import { useConnection } from '../../hooks/index.js';
import { probe } from '../../services/connection.js';
import Mark from '../brand/Mark.jsx';
import { useServiceWorker } from '../../hooks/useServiceWorker.js';
import { useAuth } from '../../app/App.jsx';
import PomoWidget from '../dashboard/PomoWidget.jsx';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: House, end: true },
  { to: '/explore', label: 'Explore Courses', short: 'Explore', icon: Compass },
  { to: '/learning', label: 'My Learning', icon: BookOpen },
  { to: '/downloads', label: 'Downloads', icon: Download },
  { to: '/assistant', label: 'AI Assistant', icon: MessageSquareText, secondary: true },
  { to: '/settings', label: 'Settings', icon: Settings, secondary: true },
];

function Logo() {
  return (
    <Link to="/dashboard" className="logo">
      <Mark size={32} />
      <span>Learn<b>Loop</b></span>
    </Link>
  );
}

function ConnectionStatus() {
  const { online, simulated, serverDown } = useConnection();
  const Icon = online ? Wifi : WifiOff;
  return (
    <button type="button" className={`status ${online ? 'status-online' : 'status-offline'}`} role="status" onClick={probe} title="Check the connection again">
      <i className="dot" aria-hidden="true" />
      <Icon size={15} aria-hidden="true" />
      {online ? 'Online' : simulated ? 'Offline (simulated)' : serverDown ? 'Server unreachable' : 'Offline'}
    </button>
  );
}

function ConnectionToast() {
  const { online } = useConnection();
  const [message, setMessage] = useState('');
  const previous = useRef(online);
  useEffect(() => {
    if (previous.current === online) return undefined;
    previous.current = online;
    setMessage(online ? 'Back online' : 'Connection lost. Saved courses still work.');
    const timer = setTimeout(() => setMessage(''), 3500);
    return () => clearTimeout(timer);
  }, [online]);
  return message ? <p className="toast" role="status">{message}</p> : null;
}

export default function AppLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const auth = useAuth();
  const { online, serverDown } = useConnection();
  const { updateReady, applyUpdate } = useServiceWorker();
  const { pathname } = useLocation();
  const main = useRef(null);
  const previous = useRef(pathname);

  // After navigation, start at the top and move focus to the new page.
  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className={`shell ${collapsed ? 'is-collapsed' : ''}`}>
      <a href="#main" className="skip-link">Skip to content</a>
      <ConnectionToast />
      <aside className="sidebar">
        <Logo />
        <nav aria-label="Main">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="nav-link" title={label}>
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <p className="sidebar-note">Progress is saved on this device.</p>
        <button type="button" className="logout-button" onClick={auth.logout}><LogOut size={17} aria-hidden="true" /><span>Log out</span></button>
      </aside>

      <div className="content">
        <header className="topbar">
          <div className="topbar-logo"><Logo /></div>
          <button type="button" className="icon-button collapse-toggle" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-pressed={collapsed}>
            <PanelLeft size={18} />
          </button>
          <div className="topbar-end">
            {auth.user?.type === 'google' && <span className="user-chip">{auth.user.picture && <img src={auth.user.picture} alt="" />}<span>{auth.user.name}</span></span>}
            <ConnectionStatus />
            <button type="button" className="icon-button logout-mobile" onClick={auth.logout} aria-label="Log out" title="Log out"><LogOut size={17} aria-hidden="true" /></button>
            {NAV.filter((item) => item.secondary).map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className="icon-button mobile-only" aria-label={label}>
                <Icon size={18} />
              </NavLink>
            ))}
          </div>
        </header>
        {!online && (
          <p className="banner">{serverDown ? 'Your internet is on, but the LearnLoop server is not responding. If you run it on your computer, start it again.' : 'You are offline.'} Downloaded courses, quizzes and progress still work.</p>
        )}
        {updateReady && (
          <p className="banner">
            A new version of LearnLoop is ready. <button type="button" className="link-button" onClick={applyUpdate}>Reload to update</button>
          </p>
        )}
        <main id="main" tabIndex={-1} ref={main}>{children}</main>
      </div>

      {pathname === '/dashboard' && <PomoWidget />}

      <nav className="bottom-nav" aria-label="Main">
        {NAV.filter((item) => !item.secondary).map(({ to, label, short, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}>
            <Icon size={20} aria-hidden="true" />
            <span>{short || label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
