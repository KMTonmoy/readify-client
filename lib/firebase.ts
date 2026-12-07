import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const config = {
  apiKey: "AIzaSyD6IHQ1g-43IQsK0lvocYeehYy9l1XB22M",
  authDomain: "readify-95d4d.firebaseapp.com",
  projectId: "readify-95d4d",
  storageBucket: "readify-95d4d.firebasestorage.app",
  messagingSenderId: "29918166454",
  appId: "1:29918166454:web:5ce052bf119408389dd517",
};

if (!config.apiKey || !config.authDomain || !config.projectId || !config.appId) {
  throw new Error(
    "Firebase env variables are missing. Names must start with NEXT_PUBLIC_FIREBASE_ and the dev server must be restarted.",
  );
}

export const app = getApps().length ? getApp() : initializeApp(config);

export const auth = getAuth(app);