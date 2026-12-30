import { useState } from 'react';
import { Download, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';
import SectionHeader from '../components/SectionHeader';
import BadgeGallery from '../components/BadgeGallery';
export default function AccountPage({ settings = false }) {
  const { user, setUser } = useAuthStore(),
    { theme, toggle } = useThemeStore();
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    interests: user?.interests?.join(', ') || '',
    dailyGoalMinutes: user?.preferences?.dailyGoalMinutes || 60,
  });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' }),
    [busy, setBusy] = useState(false);
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await api.patch('/auth/profile', {
        name: form.name,
        bio: form.bio,
        interests: form.interests
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean),
        preferences: { ...user.preferences, dailyGoalMinutes: Number(form.dailyGoalMinutes) },
      });
      setUser(r.data.user);
      toast.success('Profile updated.');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function change(e) {
    e.preventDefault();
    try {
      await api.patch('/auth/password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      toast.success('Password updated.');
    } catch (e) {
      toast.error(e.message);
    }
  }
  async function exportData() {
    try {
      const r = await api.get('/export'),
        blob = new Blob([JSON.stringify(r.data, null, 2)], { type: 'application/json' }),
        a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'devtrack-export.json';
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) {
      toast.error(e.message);
    }
  }
  return (
    <>
      <SectionHeader
        eyebrow={settings ? 'PREFERENCES' : 'YOUR ACCOUNT'}
        title={settings ? 'Settings' : 'Profile'}
        description={
          settings
            ? 'Make DevTrack work the way you like to learn.'
            : 'Your personal details and learning preferences.'
        }
      />
      <div className="settings-layout">
        <section className="settings-section">
          <div className="eyebrow">PERSONAL DETAILS</div>
          <h2>About you</h2>
          <form onSubmit={save} className="settings-form">
            <label className="field">
              Full name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label className="field">
              Username
              <input disabled value={user?.username || ''} />
            </label>
            <label className="field">
              Email
              <input disabled value={user?.email || ''} />
            </label>
            <label className="field">
              Bio
              <textarea
                rows="3"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </label>
            <label className="field">
              Learning interests
              <input
                value={form.interests}
                onChange={(e) => setForm({ ...form, interests: e.target.value })}
                placeholder="Web development, databases"
              />
            </label>
            <button className="button button-primary" disabled={busy}>
              <Save size={15} />
              {busy ? 'Saving?' : 'Save profile'}
            </button>
          </form>
        </section>
        <div className="settings-right">
          <section className="settings-section">
            <div className="eyebrow">PREFERENCES</div>
            <h2>Study habits</h2>
            <label className="field">
              Daily learning goal (minutes)
              <input
                type="number"
                min="5"
                max="1440"
                value={form.dailyGoalMinutes}
                onChange={(e) => setForm({ ...form, dailyGoalMinutes: e.target.value })}
              />
            </label>
            <div className="setting-row">
              <div>
                <strong>Appearance</strong>
                <span>Keep the workspace comfortable to read.</span>
              </div>
              <button className="button button-outline button-small" onClick={toggle}>
                Use {theme === 'light' ? 'dark' : 'light'} theme
              </button>
            </div>
          </section>
          <section className="settings-section">
            <div className="eyebrow">SECURITY</div>
            <h2>Change password</h2>
            <form onSubmit={change} className="settings-form">
              <label className="field">
                Current password
                <input
                  required
                  type="password"
                  value={pw.currentPassword}
                  onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
                />
              </label>
              <label className="field">
                New password
                <input
                  required
                  minLength="8"
                  type="password"
                  value={pw.newPassword}
                  onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
                />
              </label>
              <button className="button button-outline">Update password</button>
            </form>
          </section>
          <section className="settings-section">
            <div className="eyebrow">YOUR DATA</div>
            <h2>Take your records with you</h2>
            <p className="muted-copy">
              Download a JSON copy of your progress, plans, sessions and notes.
            </p>
            <button className="button button-outline" onClick={exportData}>
              <Download size={15} /> Export study data
            </button>
          </section>
        </div>
      </div>
      {!settings && (
        <section className="profile-badges">
          <BadgeGallery />
        </section>
      )}
    </>
  );
}
