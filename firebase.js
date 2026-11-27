
import { initializeApp, getApp, getApps } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  signInAnonymously,
} from 'firebase/auth';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyC5fWdlO0Cxq8FN87pSYXL1Cxlt8LcMr6E',
  authDomain: 'studentdictionarynew.firebaseapp.com',
  projectId: 'studentdictionarynew',
  storageBucket: 'studentdictionarynew.firebasestorage.app',
  messagingSenderId: '503230073203',
  appId: '1:503230073203:web:7c64887ce3d0ab6612dd06',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  // Reuse Auth if it was already initialized.
  auth = getAuth(app);
}

export { auth };
export const db = getFirestore(app);

export async function signInUser() {
  if (!auth.currentUser) {
    await signInAnonymously(auth);
  }

  return auth.currentUser;
}
