// Inicialização do Firebase (Auth + Firestore) — versão para o Expo Snack.
import { initializeApp, getApps, getApp, initializeAuth, getAuth, getReactNativePersistence, getFirestore } from './firebase-sdk';
import AsyncStorage from '@react-native-async-storage/async-storage';
import firebaseConfig from './firebaseConfig.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function createAuth() {
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    return getAuth(app);
  }
}

export const auth = createAuth();
auth.languageCode = 'pt-BR';
export const db = getFirestore(app);