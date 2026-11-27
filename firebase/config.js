/* =========================================
   ESTÚDIO LUNELLE
   FIREBASE CONFIGURATION
   VERSION: BETA V1.0.0
========================================= */

// FIREBASE APP
import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";

// FIREBASE AUTHENTICATION
import {
    getAuth
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

// FIRESTORE DATABASE
import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
    apiKey: "AIzaSyA9Yr8a4e7R63v4c6X3iDXAy0jGYauYy6U",
    authDomain: "estudio-lunellebd.firebaseapp.com",
    projectId: "estudio-lunellebd",
    storageBucket: "estudio-lunellebd.firebasestorage.app",
    messagingSenderId: "128206437247",
    appId: "1:128206437247:web:bfedb4c4f973e079b7b84a",
    measurementId: "G-EHRBS7JBSM"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);

// INITIALIZE AUTHENTICATION
const auth = getAuth(app);

// INITIALIZE DATABASE
const db = getFirestore(app);

// EXPORT SERVICES
export {
    app,
    auth,
    db
};

console.log("Firebase conectado com sucesso! 💜");
