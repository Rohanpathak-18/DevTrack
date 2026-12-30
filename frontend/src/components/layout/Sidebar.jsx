import { NavLink } from 'react-router-dom';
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
} from 'lucide-react';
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
export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuthStore(),
    { theme, toggle } = useThemeStore();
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
          {groups.map(([group, links]) => (
            <div className="nav-group" key={group}>
              <div className="nav-label">{group}</div>
              {links.map(([label, to, Icon]) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/app'}
                  onClick={onClose}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={17} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-bottom">
          <button className="nav-link theme-button" onClick={toggle}>
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            <span>Switch to {theme === 'light' ? 'dark' : 'light'} mode</span>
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
