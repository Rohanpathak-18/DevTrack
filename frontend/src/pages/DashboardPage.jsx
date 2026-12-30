import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowUpRight, Clock3, Plus, Timer } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import SectionHeader from '../components/SectionHeader';
import EmptyState from '../components/EmptyState';
import RecordList from '../components/RecordList';
import RecordDialog from '../components/RecordDialog';
import { notifyBadgeUnlocks } from '../components/BadgeGallery';
export default function DashboardPage() {
  const { user } = useAuthStore();
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(true);
  async function load() {
    try {
      setData((await api.get('/dashboard')).data);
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
          <div className="stats-strip">
            {[
              ['Topics tracked', s.totalTopics || 0, 'learning list'],
              ['Completed', s.completed || 0, 'topics finished'],
              ['In progress', s.inProgress || 0, 'active right now'],
              [
                'Study time',
                `${Math.floor((s.totalMinutes || 0) / 60)}h ${(s.totalMinutes || 0) % 60}m`,
                'recorded sessions',
              ],
            ].map(([label, value, hint]) => (
              <div className="stat-cell" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
                <small>{hint}</small>
              </div>
            ))}
          </div>
          <div className="dashboard-grid">
            <section className="content-section">
              <div className="section-title-row">
                <div>
                  <div className="eyebrow">YOUR LEARNING</div>
                  <h2>Progress at a glance</h2>
                </div>
                <Link className="text-link" to="/app/learning">
                  View learning <ArrowUpRight size={15} />
                </Link>
              </div>
              {s.totalTopics ? (
                <>
                  <div className="progress-summary">
                    <div className="progress-caption">
                      <span>Overall completion</span>
                      <strong>{s.completion}%</strong>
                    </div>
                    <div className="progress-track">
                      <span style={{ width: `${s.completion}%` }} />
                    </div>
                    <div className="progress-legend">
                      <span>
                        Completed <b>{s.completed}</b>
                      </span>
                      <span>
                        In progress <b>{s.inProgress}</b>
                      </span>
                      <span>
                        Not started <b>{s.pending}</b>
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <EmptyState
                  title="Your learning starts here"
                  description="Choose a topic from the library or create your own learning list."
                  action={
                    <Link className="button button-primary" to="/app/hub">
                      Explore learning hub <ArrowUpRight size={15} />
                    </Link>
                  }
                />
              )}
            </section>
            <section className="content-section">
              <div className="section-title-row">
                <div>
                  <div className="eyebrow">TODAY</div>
                  <h2>Study plan</h2>
                </div>
                <button className="button button-quiet button-small" onClick={() => setOpen(true)}>
                  <Plus size={15} /> Add task
                </button>
              </div>
              {data?.plans?.length ? (
                <RecordList items={data.plans} onToggle={toggle} />
              ) : (
                <EmptyState
                  title="A clear day"
                  description="Plan a short session and give learning a place today."
                  action={
                    <button className="button button-outline" onClick={() => setOpen(true)}>
                      Plan a session
                    </button>
                  }
                />
              )}
              <Link className="section-footer-link text-link" to="/app/planner">
                Open study planner <ArrowUpRight size={14} />
              </Link>
            </section>
            <section className="content-section">
              <div className="section-title-row">
                <div>
                  <div className="eyebrow">RECENTLY RECORDED</div>
                  <h2>Study sessions</h2>
                </div>
                <Link className="text-link" to="/app/analytics">
                  View analytics <ArrowUpRight size={15} />
                </Link>
              </div>
              {data?.sessions?.length ? (
                <div className="activity-list">
                  {data.sessions.slice(0, 4).map((x) => (
                    <div className="activity-item" key={x._id}>
                      <Clock3 size={16} />
                      <div>
                        <strong>{x.title || 'Focus session'}</strong>
                        <span>{format(new Date(x.completedAt), 'MMM d ? h:mm a')}</span>
                      </div>
                      <b>{x.durationMinutes}m</b>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No sessions yet"
                  description="Your completed focus sessions will show here."
                  action={
                    <Link to="/app/focus" className="button button-outline">
                      Start timer
                    </Link>
                  }
                />
              )}
            </section>
            <section className="content-section insight-note">
              <div>
                <div className="eyebrow">A SMALL REMINDER</div>
                <p>
                  Consistency grows from returning to the work. Pick one useful thing and give it
                  your attention.
                </p>
              </div>
            </section>
          </div>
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
