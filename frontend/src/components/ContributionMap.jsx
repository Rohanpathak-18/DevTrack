import { useMemo } from 'react';
import { eachDayOfInterval, endOfWeek, format, isAfter, startOfDay, subDays } from 'date-fns';

function levelFor(commits) {
  if (!commits) return 0;
  if (commits < 2) return 1;
  if (commits < 3) return 2;
  if (commits < 5) return 3;
  return 4;
}

export default function ContributionMap({ sessions = [], weeks = 52, compact = false }) {
  const days = useMemo(() => {
    const today = startOfDay(new Date());
    const gridEnd = endOfWeek(today);
    const start = startOfDay(subDays(gridEnd, weeks * 7 - 1));
    const totals = new Map();

    sessions.forEach((session) => {
      if (!session.completedAt) return;
      const key = format(new Date(session.completedAt), 'yyyy-MM-dd');
      const day = totals.get(key) || { minutes: 0, commits: 0 };
      day.minutes += Number(session.durationMinutes) || 0;
      day.commits += 1;
      totals.set(key, day);
    });

    const calendarDays = eachDayOfInterval({ start, end: gridEnd }).map((day) => {
      if (isAfter(day, today)) return null;
      const total = totals.get(format(day, 'yyyy-MM-dd')) || { minutes: 0, commits: 0 };
      return { day, ...total, level: levelFor(total.commits) };
    });
    return calendarDays;
  }, [sessions, weeks]);

  const activeDays = days.filter((day) => day?.minutes > 0).length;
  const totalMinutes = days.reduce((sum, day) => sum + (day?.minutes || 0), 0);
  const totalCommits = days.reduce((sum, day) => sum + (day?.commits || 0), 0);
  const months = [];
  days.forEach((entry, index) => {
    if (!entry || entry.day.getDate() > 7) return;
    const key = format(entry.day, 'yyyy-MM');
    if (!months.some((month) => month.key === key)) {
      months.push({ key, label: format(entry.day, 'MMM'), column: Math.floor(index / 7) + 1 });
    }
  });

  return (
    <section className={`contribution-map ${compact ? 'contribution-map-compact' : ''}`}>
      <div className="contribution-heading">
        <div>
          <div className="eyebrow">CONSISTENCY</div>
          <h2>Study activity</h2>
        </div>
        <span className="contribution-summary">
          {totalCommits} {totalCommits === 1 ? 'commit' : 'commits'} / {activeDays}{' '}
          {activeDays === 1 ? 'day' : 'days'} active / {Math.floor(totalMinutes / 60)}h{' '}
          {totalMinutes % 60}m studied
        </span>
      </div>
      <div className="contribution-scroll">
        <div className="contribution-calendar">
          <div className="contribution-months" aria-hidden="true">
            {months.map((month) => (
              <span key={month.key} style={{ gridColumnStart: month.column, gridRowStart: 1 }}>{month.label}</span>
            ))}
          </div>
          <div
            className="contribution-grid"
            role="img"
            aria-label={`Study activity during the past ${weeks} weeks. ${activeDays} active days and ${totalMinutes} minutes studied.`}
          >
            {days.map((entry, index) =>
              entry ? (
                <span
                  className={`contribution-day contribution-level-${entry.level}`}
                  key={format(entry.day, 'yyyy-MM-dd')}
                  title={`${format(entry.day, 'EEEE, MMMM d')}: ${entry.commits} ${entry.commits === 1 ? 'study commit' : 'study commits'}, ${entry.minutes} minutes`}
                  aria-hidden="true"
                />
              ) : (
                <span
                  className="contribution-day contribution-empty"
                  key={`empty-${index}`}
                  aria-hidden="true"
                />
              ),
            )}
          </div>
        </div>
      </div>
      <div className="contribution-footer">
        <span>Each square is one day</span>
        <div className="contribution-legend" aria-label="Activity scale, less to more">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span key={level} className={`contribution-day contribution-level-${level}`} />
          ))}
          <span>More</span>
        </div>
      </div>
    </section>
  );
}
