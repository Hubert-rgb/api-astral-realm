import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Public web config of the "astral-realms" Firebase project (same project as the previous web client).
// Can be overridden with VITE_FIREBASE_* variables, see .env.example.
const env = import.meta.env;
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyDHVIUhkatm6uyLrwMRYKyAUxLZzOO_ct0',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'astral-realms.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'astral-realms',
  appId: env.VITE_FIREBASE_APP_ID || '1:652592528328:web:067c3ff947dda9293f9efd',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const googleProvider = new GoogleAuthProvider();
