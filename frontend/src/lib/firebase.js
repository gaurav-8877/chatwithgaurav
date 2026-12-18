import { initializeApp } from "firebase/app";
import { getAuth }       from "firebase/auth";

// Fill these from: Firebase Console → Project Settings → Your apps → Web app
// Then paste values in frontend/.env  (prefix every key with VITE_)
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

// initializeApp() throws without an apiKey, which would take the whole bundle down on load.
// Phone (OTP) login is optional; without Firebase config `auth` is null and the login page
// hides the phone link (see LoginPage.jsx).
const configured = Boolean(firebaseConfig.apiKey);

export const auth = configured ? getAuth(initializeApp(firebaseConfig)) : null;
