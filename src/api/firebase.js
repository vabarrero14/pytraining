// src/api/firebase.js - Versión sin Storage
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCa50fU7cVhq1qSI9wUTRExLui0gWsh86M",
  authDomain: "pytrainig.firebaseapp.com",
  projectId: "pytrainig",
  storageBucket: "pytrainig.firebasestorage.app", // Mantener pero no usar
  messagingSenderId: "942276827016",
  appId: "1:942276827016:web:1c91be9c091f0859a74c3d",
  measurementId: "G-NT5LFQZKLH"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

// Exportamos solo lo que necesitamos
export { app, analytics, auth, db };
export default app;