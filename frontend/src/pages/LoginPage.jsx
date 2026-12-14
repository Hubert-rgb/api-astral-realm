import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { DEV_LOGIN_ENABLED, useAuth } from '../auth/AuthContext';
import Frame from '../components/ui/Frame';
import Button from '../components/ui/Button';
import Logo from '../components/icons/Logo';
import LoadingScreen from '../components/ui/LoadingScreen';
import './pages.css';

export default function LoginPage() {
  const { user, loading, error, signInWithGoogle, signInLocally } = useAuth();
  const location = useLocation();
  const [name, setName] = useState('');

  if (user) return <Navigate to={location.state?.from || '/'} replace />;
  if (loading) return <LoadingScreen label="Connecting to the realm…" />;

  return (
    <main className="login">
      <Logo size={64} className="login__logo" />
      <Frame className="login__card" innerClassName="login__inner">
        <h1 className="login__title">Sign In</h1>
        <p className="muted login__lead">
          Build an empire across a randomly generated galaxy. Up to 8 commanders, about 30 days, one throne.
        </p>
        <Button variant="primary" block onClick={signInWithGoogle}>
          <GoogleMark /> Sign in with Google
        </Button>

        {DEV_LOGIN_ENABLED && (
          <form
            className="login__dev"
            onSubmit={(e) => {
              e.preventDefault();
              signInLocally(name);
            }}
          >
            <div className="login__or">
              <span>or play locally</span>
            </div>
            <label className="field">
              <span className="field__label">Commander name</span>
              <span className="input-frame">
                <input
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Commander name"
                  autoComplete="nickname"
                  maxLength={40}
                />
              </span>
            </label>
            <Button type="submit" block disabled={!name.trim()}>
              Enter
            </Button>
          </form>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </Frame>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
