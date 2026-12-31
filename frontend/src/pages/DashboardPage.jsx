import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { addDays, format, isSameDay, startOfWeek } from 'date-fns';
import { ArrowUpRight, Clock3, Plus, Timer } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import SectionHeader from '../components/SectionHeader';
import EmptyState from '../components/EmptyState';
import RecordList from '../components/RecordList';
import RecordDialog from '../components/RecordDialog';
import ContributionMap from '../components/ContributionMap';
import { notifyBadgeUnlocks } from '../components/BadgeGallery';
export default function DashboardPage() {
  const { user } = useAuthStore();
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(true);
  async function load() {
    try {
      const [dashboard, progress, activitySessions] = await Promise.all([
        api.get('/dashboard'),
        api.get('/progress'),
        api.get('/sessions', { params: { limit: 500 } }),
      ]);
      setData({
        ...dashboard.data,
        progress: progress.data,
        activitySessions: activitySessions.data,
      });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  const h = new Date().getHours();
  const greeting = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  async function create(f) {
    await api.post('/plans', { ...f, date: new Date(f.date) });
    toast.success('Added to today?s plan.');
    load();
  }
  async function toggle(x) {
    const response = await api.patch(`/plans/${x._id}`, { completed: !x.completed });
    notifyBadgeUnlocks(response);
    load();
  }
  const s = data?.stats || {};
  const sessions = data?.activitySessions || [];
  const today = new Date();
  const todayMinutes = sessions
    .filter((session) => session.completedAt && isSameDay(new Date(session.completedAt), today))
    .reduce((total, session) => total + (Number(session.durationMinutes) || 0), 0);
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const week = Array.from({ length: 7 }, (_, index) => {
    const day = addDays(weekStart, index);
    const daySessions = sessions.filter(
      (session) => session.completedAt && isSameDay(new Date(session.completedAt), day),
    );
    const minutes = daySessions.reduce(
      (total, session) => total + (Number(session.durationMinutes) || 0),
      0,
    );
    return { day, minutes, commits: daySessions.length };
  });
  const maxDayMinutes = Math.max(...week.map((day) => day.minutes), 1);
  const totalTopics = Number(s.totalTopics) || 0;
  const completedTopics = Number(s.completed) || 0;
  const inProgressTopics = Number(s.inProgress) || 0;
  const pendingTopics = Number(s.pending) || 0;
  const completionShare = totalTopics ? (completedTopics / totalTopics) * 100 : 0;
  const progressShare = totalTopics ? (inProgressTopics / totalTopics) * 100 : 0;
  const pendingShare = totalTopics ? (pendingTopics / totalTopics) * 100 : 0;
  const weeklyCommits = week.reduce((total, day) => total + day.commits, 0);
  const dashboardHighlights = [
    ...(data?.notes || []).slice(0, 2).map((note) => ({
      id: `note-${note._id}`,
      title: note.title,
      detail: note.category || 'Saved note',
      href: '/app/notes',
    })),
    ...(data?.revisions || []).slice(0, 2).map((revision) => ({
      id: `revision-${revision._id}`,
      title: revision.title,
      detail: revision.dueDate ? `Review by ${format(new Date(revision.dueDate), 'MMM d')}` : 'Due for review',
      href: '/app/revisions',
    })),
  ];
  return (
    <>
      <SectionHeader
        eyebrow={format(new Date(), 'EEEE, MMMM d')}
        title={`${greeting}, ${user?.name?.split(' ')[0] || 'there'}.`}
        description="A little progress, made consistently, adds up."
        action={
          <Link className="button button-primary" to="/app/focus">
            <Timer size={16} />
            Start a focus session
          </Link>
        }
      />
      {busy ? (
        <div className="page-loading">
          <span className="spinner" />
          Loading your workspace
        </div>
      ) : (
        <>
          <div className="dashboard-reference-grid">
            <div className="dashboard-column">
              <section className="dashboard-panel hours-panel">
                <span className="dashboard-panel-label">TODAY'S STUDY TIME</span>
                <strong className="hours-total">{Math.floor(todayMinutes / 60)}h {todayMinutes % 60}m</strong>
                <span className="dashboard-muted">Across completed focus sessions</span>
                <div className="hours-summary">
                  <span><i className="summary-dot summary-dot-indigo" />{todayMinutes} minutes studied today</span>
                  <Link className="text-link" to="/app/focus">Focus timer <ArrowUpRight size={14} /></Link>
                </div>
              </section>
              <section className="dashboard-panel today-plan-panel">
                <div className="dashboard-panel-heading">
                  <div><span className="dashboard-panel-label">YOUR SCHEDULE</span><h2>Today's plan</h2></div>
                  <button className="icon-button panel-add-button" title="Add task" onClick={() => setOpen(true)}><Plus size={17} /></button>
                </div>
                {data?.plans?.length ? <RecordList items={data.plans} onToggle={toggle} /> : <EmptyState title="Nothing planned today" description="Add a study session when you’re ready." action={<button className="button button-outline" onClick={() => setOpen(true)}>Add a session</button>} />}
                <Link className="section-footer-link text-link" to="/app/planner">Open calendar <ArrowUpRight size={14} /></Link>
              </section>
              <section className="dashboard-panel recent-sessions-panel">
                <div className="dashboard-panel-heading"><div><span className="dashboard-panel-label">RECENTLY RECORDED</span><h2>Study sessions</h2></div><Link className="text-link" to="/app/analytics">View all <ArrowUpRight size={14} /></Link></div>
                {data?.sessions?.length ? <div className="activity-list">{data.sessions.slice(0, 4).map((session) => <div className="activity-item" key={session._id}><Clock3 size={16} /><div><strong>{session.title || 'Focus session'}</strong><span>{format(new Date(session.completedAt), 'MMM d, h:mm a')}</span></div><b>{session.durationMinutes}m</b></div>)}</div> : <p className="dashboard-muted">Completed focus sessions will appear here.</p>}
              </section>
            </div>
            <div className="dashboard-column dashboard-center-column">
              <section className="dashboard-panel weekly-activity-panel">
                <div className="dashboard-panel-heading">
                  <div><span className="dashboard-panel-label">YOUR ACTIVITY</span><h2>This week</h2></div>
                  <Link className="text-link" to="/app/analytics">Analytics <ArrowUpRight size={14} /></Link>
                </div>
                <p className="weekly-total">{(week.reduce((total, day) => total + day.minutes, 0) / 60).toFixed(1)} <span>hours studied</span></p>
                <div className="weekly-commit-counter"><strong>{weeklyCommits}</strong> study {weeklyCommits === 1 ? 'commit' : 'commits'} this week</div>
                <div className="weekly-chart" role="img" aria-label="Study minutes by day this week">
                  {week.map(({ day, minutes, commits }) => <div className="weekly-chart-day" key={day.toISOString()} title={`${format(day, 'EEEE')}: ${commits} ${commits === 1 ? 'study commit' : 'study commits'}, ${minutes} minutes`}><div className="weekly-chart-track"><span style={{ height: `${minutes ? Math.max(5, (minutes / maxDayMinutes) * 100) : 0}%` }} /></div><span>{format(day, 'EEE')}</span></div>)}
                </div>
              </section>
              <section className="dashboard-panel continue-panel">
                <div className="dashboard-panel-heading"><div><span className="dashboard-panel-label">PICK UP WHERE YOU LEFT OFF</span><h2>Continue learning</h2></div><Link className="text-link" to="/app/learning">All topics <ArrowUpRight size={14} /></Link></div>
                {data?.progress?.length ? <div className="activity-list">{data.progress.slice(0, 5).map((item) => <Link className="activity-item learning-activity" to="/app/learning" key={item._id}><span className="learning-activity-mark" aria-hidden="true" /><div><strong>{item.title}</strong><span>{item.category || item.status?.replace('-', ' ') || 'In your learning list'}</span></div><ArrowUpRight size={14} /></Link>)}</div> : <EmptyState title="Your next topic is waiting" description="Explore the library to choose what to learn next." action={<Link className="button button-outline" to="/app/hub">Browse topics</Link>} />}
              </section>
              <section className="dashboard-panel study-prompt-panel">
                <div className="dashboard-panel-label">MAKE A LITTLE ROOM TO LEARN</div>
                <p>Choose one topic and give it your full attention.</p>
                <Link className="text-link" to="/app/focus">Start a focus session <ArrowUpRight size={14} /></Link>
              </section>
            </div>
            <div className="dashboard-column">
              <section className="dashboard-panel statistics-panel">
                <div className="dashboard-panel-heading"><div><span className="dashboard-panel-label">YOUR LEARNING</span><h2>Statistics</h2></div><Link className="icon-button" to="/app/learning" aria-label="Open learning list"><ArrowUpRight size={17} /></Link></div>
                <div className="statistics-overview"><div className="statistics-donut" style={{ background: `conic-gradient(var(--dashboard-green) 0% ${completionShare}%, var(--dashboard-indigo) ${completionShare}% ${completionShare + progressShare}%, var(--dashboard-amber) ${completionShare + progressShare}% ${completionShare + progressShare + pendingShare}%, var(--soft) ${completionShare + progressShare + pendingShare}% 100%)` }}><div><strong>{totalTopics}</strong><span>topics</span></div></div><div className="statistics-total"><strong>{s.completion || 0}%</strong><span>completed</span></div></div>
                <div className="statistics-breakdown"><div><span><i className="summary-dot summary-dot-green" />Completed</span><strong>{completedTopics}</strong></div><div><span><i className="summary-dot summary-dot-indigo" />In progress</span><strong>{inProgressTopics}</strong></div><div><span><i className="summary-dot summary-dot-amber" />Not started</span><strong>{pendingTopics}</strong></div></div>
                {totalTopics === 0 && <Link className="button button-outline statistics-empty-link" to="/app/hub">Explore the library</Link>}
              </section>
              <section className="dashboard-panel highlights-panel">
                <div className="dashboard-panel-heading"><div><span className="dashboard-panel-label">YOUR WORKSPACE</span><h2>Notes & reviews</h2></div><Link className="text-link" to="/app/notes">Open notes <ArrowUpRight size={14} /></Link></div>
                {dashboardHighlights.length ? <div className="activity-list">{dashboardHighlights.map((item) => <Link className="activity-item learning-activity" to={item.href} key={item.id}><span className="learning-activity-mark" aria-hidden="true" /><div><strong>{item.title}</strong><span>{item.detail}</span></div><ArrowUpRight size={14} /></Link>)}</div> : <div className="highlights-empty"><p>Saved notes and due reviews appear here.</p><div><Link className="button button-quiet button-small" to="/app/notes">Create a note</Link><Link className="button button-quiet button-small" to="/app/revisions">Review topics</Link></div></div>}
              </section>
            </div>
          </div>
          <ContributionMap sessions={sessions} weeks={52} />
        </>
      )}
      <RecordDialog
        open={open}
        onClose={() => setOpen(false)}
        onSave={create}
        kind="Planner task"
      />
    </>
  );
}
