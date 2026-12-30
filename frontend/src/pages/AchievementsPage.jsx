import { useEffect, useState } from 'react';
import { Award, BookOpen, CheckCircle2, Clock3, Map } from 'lucide-react';
import api from '../services/api';
import SectionHeader from '../components/SectionHeader';
export default function AchievementsPage() {
  const [data, setData] = useState({ progress: [], sessions: [], roadmaps: [] });
  useEffect(() => {
    Promise.all([api.get('/analytics'), api.get('/roadmaps')])
      .then(([a, r]) => setData({ ...a.data, roadmaps: r.data }))
      .catch(() => {});
  }, []);
  const badges = [
    [
      'First topic',
      'Complete your first topic',
      BookOpen,
      (d) => d.progress.filter((x) => x.status === 'completed').length >= 1,
    ],
    [
      'Ten topics',
      'Complete ten topics',
      CheckCircle2,
      (d) => d.progress.filter((x) => x.status === 'completed').length >= 10,
    ],
    [
      'Five hours',
      'Record five study hours',
      Clock3,
      (d) => d.sessions.reduce((a, x) => a + x.durationMinutes, 0) >= 300,
    ],
    ['First roadmap', 'Create your first roadmap', Map, (d) => d.roadmaps.length >= 1],
    [
      'Twenty five topics',
      'Complete twenty five topics',
      Award,
      (d) => d.progress.filter((x) => x.status === 'completed').length >= 25,
    ],
  ];
  return (
    <>
      <SectionHeader
        eyebrow="MILESTONES"
        title="Achievements"
        description="A quiet record of the progress you?ve made along the way."
      />
      <div className="achievement-list">
        {badges.map(([title, desc, Icon, check]) => {
          const yes = check(data);
          return (
            <article className={`achievement-row ${yes ? 'unlocked' : ''}`} key={title}>
              <div className="achievement-icon">
                <Icon size={19} />
              </div>
              <div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
              <span className="achievement-status">{yes ? 'Unlocked' : 'In progress'}</span>
            </article>
          );
        })}
      </div>
      <p className="achievement-note">
        Achievements are calculated from your saved learning activity.
      </p>
    </>
  );
}
