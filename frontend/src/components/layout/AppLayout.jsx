import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import Sidebar from './Sidebar';
const titles = {
  '/app': 'Dashboard',
  '/app/hub': 'Learning hub',
  '/app/learning': 'My learning',
  '/app/roadmaps': 'Roadmaps',
  '/app/planner': 'Study planner',
  '/app/focus': 'Focus timer',
  '/app/notes': 'My notes',
  '/app/revisions': 'Revision center',
  '/app/analytics': 'Analytics',
  '/app/achievements': 'Achievements',
  '/app/profile': 'Profile',
  '/app/settings': 'Settings',
};
export default function AppLayout() {
  const [open, setOpen] = useState(false),
    loc = useLocation();
  return (
    <div className="app-shell">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <main className="main-shell">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setOpen(true)}>
            <Menu size={19} />
          </button>
          <span className="topbar-title">{titles[loc.pathname] || 'DevTrack'}</span>
          <div className="topbar-right">
            <span>Your learning workspace</span>
            <span className="search-shortcut">
              <Search size={15} /> Search
            </span>
          </div>
        </header>
        <div className="page-wrap">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
