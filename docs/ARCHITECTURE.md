# VERO LEATHER — System Architecture

## 1. Project Overview
VERO LEATHER is a full-stack luxury leather fashion e-commerce application built with TypeScript, Firebase Authentication, Cloud Firestore, Firebase Storage security rules, and Firebase Cloud Functions.

### Runtime Note
- The **live interactive storefront** in this workspace runs as a responsive, mobile-first **React + Vite + TypeScript + Tailwind CSS** web application with bottom-tab mobile navigation, desktop top bar, and real Cloud Firestore persistence.
- The **`backend/`** directory contains the production **Firestore Security Rules**, **Storage Security Rules**, **Composite Indexes**, and **Cloud Functions (TypeScript)** designed for deployment via Firebase CLI (`firebase deploy`).

## 2. Layered Frontend Architecture
- **`src/firebase/config.ts`**: Initializes Firebase App, Auth, and Firestore (explicit database ID), runs startup connectivity validation (`testConnection`), and formats structured errors (`handleFirestoreError`).
- **`src/services/firebaseService.ts`**: Encapsulates all Auth and Firestore CRUD calls (Signup, Login, Google Sign-In, Password Reset, Profile, Wishlist, Cart, Addresses, Orders, Admin Catalog Seed).
- **`src/context/StoreContext.tsx`**: Holds session readiness (`onAuthStateChanged`), live owner-scoped Firestore `onSnapshot` listeners, local guest fallback before login, filter state, and toast feedback.
- **`src/utils/validation.ts`**: Shared input sanitization, regex checks, stock validation, and shipping/total calculations aligned with `firebase-blueprint.json`.
- **`src/screens/` & `src/components/`**: Pure presentation components focused on typography, accessibility, responsive layout, and clear loading/empty/error states.

## 3. Data Flow
1. User browses the 28-item catalog (bundled instant start + optional Firestore catalog sync).
2. Authenticated sessions subscribe to owner-scoped `wishlists/`, `carts/`, `addresses/`, and `orders/` using `where('userId', '==', uid)` and bounded `limit(...)` clauses.
3. During checkout, the client validates delivery address, stock limits, and payment choice (COD or simulated Demo Card — card numbers are never transmitted or saved).
4. In production deployment, `createOrder` in `backend/functions/src/orders/createOrder.ts` recalculates all prices authoritatively inside a Firestore transaction and decrements product stock atomically.
