import { Link } from 'react-router-dom';
import { BookOpen, Mail } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
export default function ForgotPasswordPage() {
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
          <div className="eyebrow">ACCOUNT ACCESS</div>
          <h2>
            Get back to
            <br />
            your learning.
          </h2>
          <p>Your progress stays in your personal workspace.</p>
        </div>
      </div>
      <div className="auth-main">
        <div className="auth-form-wrap">
          <div className="empty-icon">
            <Mail size={18} />
          </div>
          <div className="eyebrow">PASSWORD RECOVERY</div>
          <h1>Email recovery is not configured</h1>
          <p className="auth-sub">
            DevTrack does not have an email delivery provider configured yet, so it cannot send a
            password reset link. Ask your workspace administrator to configure a mail service. If
            you are signed in on another device, change your password from Settings.
          </p>
          <Link className="button button-primary" to="/login">
            Return to sign in
          </Link>
          <div className="auth-switch">
            <Link to="/signup">Create an account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
