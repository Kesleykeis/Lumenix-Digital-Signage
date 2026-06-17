import { initializeApp } from "firebase/app";

import {
  getAuth,
  GoogleAuthProvider,
} from "firebase/auth";

import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB0KdBxNTdK3rF8R4p0R-CiFH2EBpOcBX4",
  authDomain: "neuromark-fit.firebaseapp.com",
  projectId: "neuromark-fit",
  storageBucket: "neuromark-fit.firebasestorage.app",
  messagingSenderId: "712597741730",
  appId: "1:712597741730:web:0d180f5bba9b4cdc4bf7fb",
  measurementId: "G-23Z7P3VN9T",
};

// FIREBASE APP
export const app = initializeApp(firebaseConfig);

// AUTH
export const auth = getAuth(app);

// GOOGLE LOGIN
export const provider = new GoogleAuthProvider();

// FIRESTORE
export const db = getFirestore(app);