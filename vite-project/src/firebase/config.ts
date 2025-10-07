// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCt6STBvZF7UhaJNzXhulHzaf4f7qdX4OI",
  authDomain: "aischeduler-7ef5e.firebaseapp.com",
  projectId: "aischeduler-7ef5e",
  storageBucket: "aischeduler-7ef5e.firebasestorage.app",
  messagingSenderId: "420715287153",
  appId: "1:420715287153:web:524a4726131ec34bd441d0",
  measurementId: "G-3FL4LD72SX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);

export default app;
