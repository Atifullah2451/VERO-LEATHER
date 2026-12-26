# VERO LEATHER — React Native Expo Mobile App

Genuine React Native + Expo SDK 52 + TypeScript + Expo Router mobile application connected to the existing VERO LEATHER Firebase backend.

## Run Locally
```bash
cd mobile
npm install
npx expo start
```

## Test on Android (Expo Go)
1. Install **Expo Go** from the Google Play Store on your Android device.
2. Run `npx expo start` inside `mobile/`.
3. Scan the QR code printed in your terminal using **Expo Go** (Android and computer on the same Wi-Fi network, or press `s` / run `npx expo start --tunnel` if on different networks).

## Firebase Note
- Public Firebase client config is pre-wired in `src/firebase/firebase-config.json` (override anytime via `EXPO_PUBLIC_FIREBASE_*` in `.env`).
- Authentication uses `getReactNativePersistence(AsyncStorage)` for secure session persistence on Android and iOS.
- Enable **Email/Password** in **Firebase Console → Authentication → Sign-in method** before testing signup/login.
