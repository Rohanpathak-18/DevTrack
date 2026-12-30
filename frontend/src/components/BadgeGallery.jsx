import { useEffect, useState } from 'react';
import { CalendarCheck2, Hourglass, LockKeyhole, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../services/api';
const icons = { 'calendar-check': CalendarCheck2, hourglass: Hourglass };
export default function BadgeGallery({ unlockedOnly = true }) {
  const [badges, setBadges] = useState([]),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    api
      .get('/achievements')
      .then((r) => setBadges(r.data))
      .catch(() => setBadges([]))
      .finally(() => setLoading(false));
  }, []);
  const shown = unlockedOnly ? badges.filter((x) => x.unlocked) : badges;
  if (loading) return <div className="badge-loading">Loading badges...</div>;
  return (
    <div className="badge-gallery">
      <div className="badge-gallery-head">
        <div>
          <div className="eyebrow">MILESTONES</div>
          <h2>{unlockedOnly ? 'Badges earned' : 'Your daily badges'}</h2>
        </div>
        <span className="badge-count">
          {badges.filter((x) => x.unlocked).length} / {badges.length} earned
        </span>
      </div>
      {shown.length ? (
        <div className="badge-grid">
          {shown.map((badge) => {
            const Icon = icons[badge.icon] || Sparkles;
            return (
              <article
                className={`badge-card ${badge.unlocked ? 'badge-earned' : ''} badge-${badge.accent}`}
                key={badge.key}
              >
                <div className="badge-medal">
                  <div className="badge-inner">
                    {badge.unlocked ? <Icon size={23} /> : <LockKeyhole size={19} />}
                  </div>
                </div>
                <div className="badge-info">
                  <span className="badge-ribbon">
                    {badge.unlocked ? 'BADGE UNLOCKED' : 'LOCKED BADGE'}
                  </span>
                  <h3>{badge.title}</h3>
                  <p>{badge.description}</p>
                  {badge.unlocked && badge.unlockedAt && (
                    <small>Earned {format(new Date(badge.unlockedAt), 'MMM d, yyyy')}</small>
                  )}
                </div>
                {badge.unlocked && <Sparkles className="badge-sparkle" size={15} />}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="badge-empty">
          <div className="badge-empty-icon">
            <Sparkles size={20} />
          </div>
          <strong>Your first badge is within reach.</strong>
          <p>
            Complete every planned task for the day or study more than 60 minutes to earn a badge.
          </p>
        </div>
      )}
    </div>
  );
}

export function notifyBadgeUnlocks(response) {
  for (const badge of response?.meta?.unlockedBadges || [])
    toast.success(`Badge unlocked: ${badge.title}`, { duration: 5500 });
}
