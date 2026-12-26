# VERO LEATHER — Mobile Setup Guide

## 1. Prerequisites
- Node.js 18+ and npm
- **Expo Go** installed on your Android or iOS device (or an Android Studio Emulator)
- Existing Firebase Project: `gen-lang-client-0271118199` (Firestore DB: `ai-studio-0e0876a0-f707-4e45-b3c5-71af0c1e32fa`)

## 2. Firebase Console Setup
Your Firebase web app credentials are already connected in `/mobile/src/firebase/firebase-config.json` and `/firebase-applet-config.json`.

Before signing in with Email/Password:
1. Open **Firebase Console → Authentication → Sign-in method**.
2. Enable **Email/Password**.
3. Verify **Cloud Firestore** and **Storage** rules are deployed from `/backend/firestore.rules` and `/backend/storage.rules`:
   ```bash
   cd backend
   firebase deploy --only firestore:rules,storage
   ```

## 3. Running the Native Android App (Expo)
```bash
cd mobile
npm install
npm run typecheck
npx expo start
```
- Press **`a`** to launch in an Android Emulator, or scan the QR code with **Expo Go** on Android.

## 4. Security Notes
- Demo card inputs are validated in memory only and never sent to Firestore or Cloud Functions.
- Order prices and stock are verified against authoritative Firestore product documents (and `/backend/functions/src/orders/createOrder.ts` when deployed).
- Test `/backend/firestore.rules` in the Firebase Emulator Suite before production deployment.
