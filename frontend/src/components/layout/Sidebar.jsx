import { NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  LayoutDashboard,
  Library,
  ListChecks,
  Map,
  CalendarDays,
  Timer,
  StickyNote,
  RotateCcw,
  ChartNoAxesColumn,
  Award,
  UserRound,
  Settings,
  Sun,
  Moon,
  LogOut,
  PanelLeftClose,
  MoreHorizontal,
  ChevronDown,
} from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useThemeStore } from '../../store/useThemeStore';
const groups = [
  ['OVERVIEW', [['Dashboard', '/app', LayoutDashboard]]],
  [
    'LEARNING',
    [
      ['Learning hub', '/app/hub', Library],
      ['My learning', '/app/learning', ListChecks],
      ['Roadmaps', '/app/roadmaps', Map],
    ],
  ],
  [
    'PRODUCTIVITY',
    [
      ['Study planner', '/app/planner', CalendarDays],
      ['Focus timer', '/app/focus', Timer],
      ['My notes', '/app/notes', StickyNote],
      ['Revision center', '/app/revisions', RotateCcw],
    ],
  ],
  [
    'INSIGHTS',
    [
      ['Analytics', '/app/analytics', ChartNoAxesColumn],
      ['Achievements', '/app/achievements', Award],
    ],
  ],
  [
    'ACCOUNT',
    [
      ['Profile', '/app/profile', UserRound],
      ['Settings', '/app/settings', Settings],
    ],
  ],
];
const primaryPaths = new Set([
  '/app',
  '/app/hub',
  '/app/learning',
  '/app/planner',
  '/app/analytics',
]);
export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuthStore(),
    { theme, toggle } = useThemeStore();
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const moreActive = groups.some(([, links]) =>
    links.some(([label, to]) => !primaryPaths.has(to) && location.pathname === to),
  );
  return (
    <>
      <div className={`sidebar-backdrop ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <BookOpen size={19} />
          </div>
          <span>devtrack</span>
          <button className="icon-button sidebar-close" onClick={onClose}>
            <PanelLeftClose size={18} />
          </button>
        </div>
        <nav className="side-nav">
          {groups.flatMap(([, links]) => links).filter(([, to]) => primaryPaths.has(to)).map(([label, to, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/app'}
              title={label}
              aria-label={label}
              onClick={() => { setMoreOpen(false); onClose(); }}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
          <div className="nav-more">
            <button
              className={`nav-link nav-more-trigger ${moreActive ? 'active' : ''}`}
              type="button"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((value) => !value)}
            >
              <MoreHorizontal size={17} />
              <span>More</span>
              <ChevronDown size={13} className="nav-more-chevron" />
            </button>
            {moreOpen && (
              <div className="nav-more-menu">
                {groups.map(([group, links]) => {
                  const secondaryLinks = links.filter(([, to]) => !primaryPaths.has(to));
                  if (!secondaryLinks.length) return null;
                  return (
                    <div className="nav-more-group" key={group}>
                      <span className="nav-more-label">{group}</span>
                      {secondaryLinks.map(([label, to, Icon]) => (
                        <NavLink
                          key={to}
                          to={to}
                          onClick={() => { setMoreOpen(false); onClose(); }}
                          className={({ isActive }) => `nav-more-link ${isActive ? 'active' : ''}`}
                        >
                          <Icon size={16} />
                          <span>{label}</span>
                        </NavLink>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </nav>
        <div className="side-bottom">
          <button
            className="nav-link theme-button"
            type="button"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            onClick={toggle}
          >
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            <span>{theme === 'light' ? 'Dark theme' : 'Light theme'}</span>
          </button>
          <div className="account-row">
            <div className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</div>
            <div className="account-copy">
              <strong>{user?.name}</strong>
              <span>@{user?.username}</span>
            </div>
            <button className="icon-button" title="Log out" onClick={logout}>
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
