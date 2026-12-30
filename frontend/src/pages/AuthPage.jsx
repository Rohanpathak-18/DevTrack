import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BookOpen, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
export default function AuthPage({ mode }) {
  const signup = mode === 'signup';
  const { user, login, signup: register } = useAuthStore();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    identity: '',
    password: '',
    confirm: '',
  });
  if (user) return <Navigate to="/app" replace />;
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  async function submit(e) {
    e.preventDefault();
    if (signup && form.password !== form.confirm) return toast.error('Passwords do not match.');
    setBusy(true);
    try {
      if (signup)
        await register({
          name: form.name,
          username: form.username,
          email: form.email,
          password: form.password,
        });
      else await login(form.identity, form.password);
      toast.success(signup ? 'Your workspace is ready.' : 'Welcome back.');
      nav('/app');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <div className="auth-aside">
        <div className="brand auth-brand">
          <div className="brand-mark">
            <BookOpen size={19} />
          </div>
          <span>devtrack</span>
        </div>
        <div className="auth-message">
          <div className="eyebrow">A PERSONAL LEARNING SPACE</div>
          <h2>
            Learn consistently.
            <br />
            Track everything.
            <br />
            <em>Grow every day.</em>
          </h2>
          <p>A quieter place to make steady progress on the things you want to learn.</p>
        </div>
        <div className="auth-foot">Built for curious minds.</div>
      </div>
      <div className="auth-main">
        <div className="auth-form-wrap">
          <div className="eyebrow">{signup ? 'GET STARTED' : 'YOUR WORKSPACE'}</div>
          <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
          <p className="auth-sub">
            {signup
              ? 'Set up a personal space for your learning.'
              : 'Sign in to pick up where you left off.'}
          </p>
          <form onSubmit={submit} className="auth-form">
            {signup && (
              <>
                <label className="field">
                  Full name
                  <input
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => set('name', e.target.value)}
                    placeholder="Rohan Sharma"
                  />
                </label>
                <div className="form-grid">
                  <label className="field">
                    Username
                    <input
                      required
                      minLength="3"
                      autoComplete="username"
                      value={form.username}
                      onChange={(e) => set('username', e.target.value)}
                      placeholder="rohan"
                    />
                  </label>
                  <label className="field">
                    Email
                    <input
                      required
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => set('email', e.target.value)}
                      placeholder="you@example.com"
                    />
                  </label>
                </div>
              </>
            )}
            {!signup && (
              <label className="field">
                Email or username
                <input
                  required
                  autoComplete="username"
                  value={form.identity}
                  onChange={(e) => set('identity', e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
            )}
            <label className="field">
              Password
              <input
                required
                minLength="8"
                type="password"
                autoComplete={signup ? 'new-password' : 'current-password'}
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                placeholder="At least 8 characters"
              />
            </label>
            {signup && (
              <label className="field">
                Confirm password
                <input
                  required
                  minLength="8"
                  type="password"
                  autoComplete="new-password"
                  value={form.confirm}
                  onChange={(e) => set('confirm', e.target.value)}
                  placeholder="Enter password again"
                />
              </label>
            )}
            <button className="button button-primary auth-submit" disabled={busy}>
              {busy ? 'Please wait?' : signup ? 'Create account' : 'Sign in'}
              <ArrowRight size={16} />
            </button>
          </form>
          {!signup && (
            <div className="auth-switch">
              <Link to="/forgot-password">Forgot password?</Link>
            </div>
          )}
          <div className="auth-switch">
            {signup ? 'Already have an account?' : 'New to DevTrack?'}{' '}
            <Link to={signup ? '/login' : '/signup'}>
              {signup ? 'Sign in' : 'Create an account'}
            </Link>
          </div>
          <div className="auth-note">
            Your account data is private and saved to your personal workspace.
          </div>
        </div>
      </div>
    </div>
  );
}
