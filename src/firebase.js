// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import {  collection, getDocs } from 'firebase/firestore';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAlDUnaq9qRLEEywvz3n9rUNFJpQ0RQ8oA",
  authDomain: "parking-aloter.firebaseapp.com",
  projectId: "parking-aloter",
  storageBucket: "parking-aloter.appspot.com",
  messagingSenderId: "534192845953",
  appId: "1:534192845953:web:45525c99884f2a939e4980",
  measurementId: "G-P49BKG9ZCF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app)
export { collection, getDocs };