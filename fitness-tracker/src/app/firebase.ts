import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyASW4zYO7-Xk1-DsHc698Ikni_zYV7-cPk',
  authDomain: 'fitness-4fc04.firebaseapp.com',
  projectId: 'fitness-4fc04',
  storageBucket: 'fitness-4fc04.firebasestorage.app',
  messagingSenderId: '13771122748',
  appId: '1:13771122748:web:db53907706114bbdaa3b39',
  measurementId: 'G-X575EF544W'
};

export const firebaseApp = initializeApp(firebaseConfig);
export const firestore = getFirestore(firebaseApp);
export const firebaseAuth = getAuth(firebaseApp);

// Analytics is available only in supported browser environments.
export const analytics = isSupported().then((supported) =>
  supported ? getAnalytics(firebaseApp) : null
);
