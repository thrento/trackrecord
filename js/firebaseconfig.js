
const firebaseConfig = {
    apiKey: "AIzaSyA873YiPhd6YpCh5_jFFmIZIG6Lx1qX9gA",
    authDomain: "trackrecord-a3d22.firebaseapp.com",
    projectId: "trackrecord-a3d22",
    storageBucket: "trackrecord-a3d22.firebasestorage.app",
    messagingSenderId: "495256900912",
    appId: "1:495256900912:web:2e7b87ec82c5bff33964f5",
    measurementId: "G-WQ301FGM5M"
};

// Initialize Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// Firebase services
const auth = firebase.auth();
const db = firebase.firestore();
