
// ==========================================
// SHOPOHOLICS - FIREBASE CONFIGURATION
// ==========================================

// Import Firebase App
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

// Import Firebase Authentication
import {
    getAuth,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// Import Cloud Firestore
import {
    getFirestore,
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Your Firebase project configuration
const firebaseConfig = {
    apiKey: "AIzaSyBAk5-UWyDBsv_46ufxbIcRy0YELl9tlk0",
    authDomain: "shopoholics-website.firebaseapp.com",
    projectId: "shopoholics-website",
    storageBucket: "shopoholics-website.firebasestorage.app",
    messagingSenderId: "693527306976",
    appId: "1:693527306976:web:33b5f5b064cb1033416685",
    measurementId: "G-20KD6P0TWY"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication and Database
const auth = getAuth(app);
const db = getFirestore(app);

// Export Firebase services and functions
export {
    app,
    auth,
    db,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    orderBy,
    serverTimestamp
};
