import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { firebaseAuth, googleProvider } from './firebase';
import { loginUser } from '../api/endpoints';
import { describeError } from '../api/client';

const DEV_LOGIN_KEY = 'astral-realms.dev-login';
export const DEV_LOGIN_ENABLED =
  (import.meta.env.VITE_ENABLE_DEV_LOGIN ?? '') === ''
    ? import.meta.env.DEV
    : import.meta.env.VITE_ENABLE_DEV_LOGIN === 'true';

const AuthContext = createContext(null);

/**
 * Resolves who is playing:
 *  1. Firebase (Google) signs the person in,
 *  2. UserController.loginUser maps {displayName, firebaseUId} onto a backend User (creates it on first login),
 *  3. `user` = backend user {id, displayName, firebaseUId} used by every game request.
 * Firebase keeps its session in the browser, so refreshing the page no longer logs the player out.
 */
export function AuthProvider({ children }) {
  const [identity, setIdentity] = useState(undefined); // undefined = still resolving
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const devLogin = DEV_LOGIN_ENABLED ? JSON.parse(localStorage.getItem(DEV_LOGIN_KEY) || 'null') : null;
    return onAuthStateChanged(firebaseAuth, (fbUser) => {
      if (fbUser) setIdentity({ displayName: fbUser.displayName || fbUser.email || 'Commander', uid: fbUser.uid });
      else setIdentity(devLogin);
    });
  }, []);

  useEffect(() => {
    if (identity === undefined) return;
    if (!identity) {
      setUser(null);
      return;
    }
    let cancelled = false;
    loginUser(identity.displayName, identity.uid)
      .then((backendUser) => !cancelled && setUser(backendUser))
      .catch((err) => {
        if (cancelled) return;
        setError(describeError(err));
        setUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, [identity]);

  const signInWithGoogle = useCallback(async () => {
    setError('');
    try {
      await signInWithPopup(firebaseAuth, googleProvider);
    } catch (err) {
      setError(err?.code === 'auth/popup-closed-by-user' ? '' : describeError(err));
    }
  }, []);

  const signInLocally = useCallback((displayName) => {
    const name = displayName.trim();
    if (!name) return;
    setError('');
    const saved = JSON.parse(localStorage.getItem(DEV_LOGIN_KEY) || 'null');
    const devIdentity = saved?.displayName === name ? saved : { displayName: name, uid: `dev-${crypto.randomUUID()}` };
    localStorage.setItem(DEV_LOGIN_KEY, JSON.stringify(devIdentity));
    setIdentity(devIdentity);
  }, []);

  const signOut = useCallback(async () => {
    localStorage.removeItem(DEV_LOGIN_KEY);
    setUser(null);
    setIdentity(null);
    await firebaseSignOut(firebaseAuth).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({
      user,
      error,
      loading: identity === undefined || (identity && !user && !error),
      signInWithGoogle,
      signInLocally,
      signOut,
    }),
    [user, error, identity, signInWithGoogle, signInLocally, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
