import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { format, subDays } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../services/api';
import SectionHeader from '../components/SectionHeader';
import ContributionMap from '../components/ContributionMap';
export default function AnalyticsPage() {
  const [data, setData] = useState({ sessions: [], progress: [] });
  useEffect(() => {
    api
      .get('/analytics')
      .then((r) => setData(r.data))
      .catch((e) => toast.error(e.message));
  }, []);
  const chart = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const day = subDays(new Date(), 6 - i);
        const n = data.sessions
          .filter(
            (s) => format(new Date(s.completedAt), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd'),
          )
          .reduce((a, s) => a + s.durationMinutes, 0);
        return { day: format(day, 'EEE'), hours: Number((n / 60).toFixed(1)) };
      }),
    [data],
  );
  const total = data.sessions.reduce((a, s) => a + s.durationMinutes, 0),
    done = data.progress.filter((p) => p.status === 'completed').length;
  const cats = Object.entries(
    data.progress.reduce((a, p) => {
      const k = p.category || 'Uncategorized';
      a[k] ??= { all: 0, done: 0 };
      a[k].all++;
      if (p.status === 'completed') a[k].done++;
      return a;
    }, {}),
  );
  return (
    <>
      <SectionHeader
        eyebrow="YOUR ACTIVITY"
        title="Analytics"
        description="See the learning habits you?re building over time."
      />
      <div className="analytics-stats">
        {[
          [
            'Total study time',
            `${Math.floor(total / 60)}h ${total % 60}m`,
            `Across ${data.sessions.length} sessions`,
          ],
          ['Topics completed', done, 'From your learning list'],
          [
            'Topics in progress',
            data.progress.filter((p) => p.status === 'in-progress').length,
            'Currently active',
          ],
          [
            'Learning list',
            data.progress.length ? `${Math.round((done / data.progress.length) * 100)}%` : '0%',
            'Completion rate',
          ],
        ].map((x) => (
          <div key={x[0]}>
            <span>{x[0]}</span>
            <strong>{x[1]}</strong>
            <small>{x[2]}</small>
          </div>
        ))}
      </div>
      <ContributionMap sessions={data.sessions} weeks={52} />
      <div className="analytics-grid">
        <section className="chart-section">
          <div className="section-title-row">
            <div>
              <div className="eyebrow">LAST SEVEN DAYS</div>
              <h2>Study time</h2>
            </div>
            <span className="chart-unit">Hours per day</span>
          </div>
          {data.sessions.length ? (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 3" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)' }}
                  />
                  <Bar dataKey="hours" fill="var(--accent)" radius={[3, 3, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="chart-empty">
              Your activity appears once you complete a focus session.
            </div>
          )}
        </section>
        <section className="chart-section">
          <div className="section-title-row">
            <div>
              <div className="eyebrow">BY CATEGORY</div>
              <h2>Learning progress</h2>
            </div>
          </div>
          {cats.length ? (
            cats.map(([name, v]) => (
              <div className="category-progress" key={name}>
                <div>
                  <span>{name}</span>
                  <strong>
                    {v.done}/{v.all}
                  </strong>
                </div>
                <div className="progress-track">
                  <span style={{ width: `${(v.done / v.all) * 100}%` }} />
                </div>
              </div>
            ))
          ) : (
            <div className="chart-empty">Add topics to your learning list to see progress.</div>
          )}
        </section>
      </div>
    </>
  );
}
