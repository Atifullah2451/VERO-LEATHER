import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  // @ts-expect-error -- firebase/auth exports getReactNativePersistence in React Native Metro bundle
  getReactNativePersistence,
  initializeAuth,
  type Auth,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import defaultConfig from './firebase-config.json';

const hasEnvProjectId = Boolean(process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID?.trim());
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY?.trim() || defaultConfig.apiKey,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() || defaultConfig.authDomain,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID?.trim() || defaultConfig.projectId,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() || defaultConfig.storageBucket,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() || defaultConfig.messagingSenderId,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID?.trim() || defaultConfig.appId,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID?.trim() || defaultConfig.measurementId || undefined,
};

const rawDatabaseId = (
  process.env.EXPO_PUBLIC_FIREBASE_DATABASE_ID?.trim() ||
  defaultConfig.firestoreDatabaseId ||
  '(default)'
).trim();
export const firestoreDatabaseId = rawDatabaseId === 'default' || !rawDatabaseId ? '(default)' : rawDatabaseId;

if (__DEV__) {
  console.log('[Firebase] Initialized config', {
    projectId: firebaseConfig.projectId,
    authDomain: firebaseConfig.authDomain,
    databaseId: firestoreDatabaseId,
    configSource: hasEnvProjectId ? 'env' : 'firebase-config.json',
  });
}

export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let authInstance: Auth;
if (Platform.OS !== 'web' && typeof getReactNativePersistence === 'function') {
  try {
    authInstance = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // Already initialized during Fast Refresh
    authInstance = getAuth(app);
  }
} else {
  authInstance = getAuth(app);
}

export const auth = authInstance;
export const db =
  firestoreDatabaseId === '(default)' ? getFirestore(app) : getFirestore(app, firestoreDatabaseId);
export const storage = getStorage(app);

export const VERIFIED_ADMIN_EMAIL = 'atifullah7387@gmail.com';

export async function testFirebaseConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      return false;
    }
    return true;
  }
}

export function getFriendlyErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const raw = error instanceof Error ? error.message : String(error);
  const combined = `${code} ${raw}`;

  if (combined.includes('auth/operation-not-allowed')) {
    return 'Enable Email/Password under Firebase Console → Authentication → Sign-in method.';
  }
  if (combined.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (
    combined.includes('auth/weak-password') ||
    combined.includes('auth/password-does-not-meet-requirements')
  ) {
    return 'Password is too weak. Use at least 8 characters with an uppercase letter and a number.';
  }
  if (
    combined.includes('auth/invalid-credential') ||
    combined.includes('auth/wrong-password') ||
    combined.includes('auth/user-not-found')
  ) {
    return 'Incorrect email or password. Please try again.';
  }
  if (combined.includes('auth/email-already-in-use')) {
    return 'An account with this email already exists.';
  }
  if (combined.includes('auth/invalid-api-key') || combined.includes('auth/configuration-not-found')) {
    return 'Firebase Authentication is misconfigured. Verify your project settings.';
  }
  if (combined.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (combined.includes('auth/network-request-failed')) {
    return 'Network unavailable. Check your connection and try again.';
  }
  if (combined.includes('permission-denied') || combined.includes('Missing or insufficient permissions')) {
    return 'Permission denied by Firestore security rules.';
  }
  if (combined.includes('database') && combined.includes('does not exist')) {
    return 'Firestore database was not found. Verify EXPO_PUBLIC_FIREBASE_DATABASE_ID is "(default)".';
  }
  return raw || 'Something went wrong. Please try again.';
}
