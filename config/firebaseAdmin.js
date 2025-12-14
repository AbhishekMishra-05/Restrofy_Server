// config/firebaseAdmin.js
import admin from "firebase-admin";
import { readFileSync } from "fs";

// ✅ Load your Firebase Admin SDK credentials
// Make sure the path to your JSON file is correct
const serviceAccount = JSON.parse(readFileSync("./serviceAccountKey.json", "utf8"));

// ✅ Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
  console.log("🔥 Firebase Admin initialized successfully");
}

// ✅ Export the initialized admin instance
export default admin;
