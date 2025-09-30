import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyApUBjL4jY_D1Gydlj8-Y1SE8ABviiBJa8",
  authDomain: "hackathon-a0eef.firebaseapp.com",
  projectId: "hackathon-a0eef",
  storageBucket: "hackathon-a0eef.appspot.com",
  messagingSenderId: "451530649741",
  appId: "1:451530649741:web:ab7c608f658ad66bfab2c4"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);