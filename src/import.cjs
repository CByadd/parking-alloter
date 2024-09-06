const admin = require('firebase-admin');
const fs = require('fs');

// Path to your Firebase admin credentials file
const serviceAccount = require('./park.json');

// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});


const db = admin.firestore();


// Load your local JSON data
const data = JSON.parse(fs.readFileSync('./credentials.json', 'utf8'));

// Reference to the Firestore collection where you want to upload the data
const collectionName = 'hello'; // Update this with your Firestore collection

// Upload data to Firestore
const uploadDataToFirestore = async () => {
  try {
    for (let docKey in data) {
      if (data.hasOwnProperty(docKey)) {
        const docData = data[docKey];
        await db.collection(collectionName).doc(docKey).set(docData);
        console.log(`Document ${docKey} successfully written!`);
      }
    }
    console.log('All data successfully uploaded to Firestore.');
  } catch (error) {
    console.error('Error uploading data:', error);
  }
};

// Run the upload function
uploadDataToFirestore();
