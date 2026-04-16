import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDyZ3uOMfwZjET5QG2tk06bqxfj04ckO2I",
  authDomain: "mira-makeup.firebaseapp.com",
  projectId: "mira-makeup",
  storageBucket: "mira-makeup.firebasestorage.app",
  messagingSenderId: "716959630245",
  appId: "1:716959630245:web:bd844004cd4626bae99e4c"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
