// src/lib/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDFAppz9Gl1n6uhaAOoXGSK0tQ1EidEVnU",
  authDomain: "dadson-fleetops-dev.firebaseapp.com",
  projectId: "dadson-fleetops-dev",
  storageBucket: "dadson-fleetops-dev.firebasestorage.app",
  messagingSenderId: "160829428992",
  appId: "1:160829428992:web:661ac746937e561ef94fe5",
};

console.log("🔥 HARDCODED KEY:", firebaseConfig.apiKey);

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;