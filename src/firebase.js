// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import {  collection, getDocs } from 'firebase/firestore';
import { doc, writeBatch } from "firebase/firestore";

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

const jsonData = [
  { number: "4" },
  { number: "5" },
  { number: "6" },
  { number: "7" },
  { number: "8" },
  { number: "9" },
  { number: "10" },
  { number: "11" },
  { number: "12" },
  { number: "13" },
  { number: "14" },
  { number: "15" },
  { number: "16" },
  { number: "17" },
  { number: "18" },
  { number: "26" },
  { number: "27" },
  { number: "28" },
  { number: "29" },
  { number: "30" },
  { number: "31" },
  { number: "32" },
  { number: "33" },
  { number: "34" },
  { number: "35" },
  { number: "36" },
  { number: "37" },
  { number: "38" },
  { number: "39" },
  { number: "40" },
  { number: "44" },
  { number: "45" },
  { number: "46" },
  { number: "47" },
  { number: "48" },
  { number: "49" },
  { number: "50" },
  { number: "51" },
  { number: "52" },
  { number: "53" },
  { number: "54" },
  { number: "55" },
  { number: "56" },
  { number: "57" },
  { number: "58" },
  { number: "69" },
  { number: "71" },
  { number: "72" },
  { number: "73" },
  { number: "74" },
  { number: "75" },
  { number: "76" },
  { number: "77" },
  { number: "78" },
  { number: "79" },
  { number: "80" },
  { number: "83" },
  { number: "84" },
  { number: "85" },
  { number: "86" },
  { number: "87" },
  { number: "88" },
  { number: "89" },
  { number: "90" },
  { number: "91" }


];

// Uploading JSON data to Firestore


async function uploadData() {
  try {
    const batch = writeBatch(db);
    const userCollection = collection(db, "parkingSlots"); 

    jsonData.forEach(item => {
      const docRef = doc(userCollection, item.number); // Use 'item.number' as the document ID
      batch.set(docRef, item);
    });

    await batch.commit();
    console.log("Documents successfully written!");
  } catch (error) {
    console.error("Error writing documents: ", error);
  }
}

uploadData();