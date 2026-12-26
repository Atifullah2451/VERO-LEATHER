# VERO LEATHER — Security Guide (Plain Language)

This document explains every security safeguard built into VERO LEATHER in clear, presentation-ready language.

## 1. Default-Deny Rule
The very first rule in `firestore.rules` and `storage.rules` blocks **all** access (`allow read, write: if false`). Only explicitly authorized actions on known collections are allowed.

## 2. Never Store Passwords or Card Numbers
- **Passwords** are handled entirely by Firebase Authentication (salted hashing on Google's servers). Our Firestore rules explicitly reject any unexpected field like `password`, `isAdmin`, or `role` using `hasOnly(...)`.
- **Demo Card Payments** are simulated in memory only. Card numbers, expiration dates, and CVV codes are cleared after checkout and **never** written to Firestore, `localStorage`, or backend logs. The Cloud Function `createOrder` also explicitly rejects any request containing card fields.

## 3. Private Data Isolation (User Ownership)
Every personal collection (`users`, `wishlists`, `carts`, `addresses`, `orders`) checks that `request.auth.uid` matches the document owner's `userId`. Even if someone manually sends a Firestore query for another user's ID, the database blocks the request.

## 4. Duplicate Prevention & ID Poisoning Protection
- Wishlist document IDs follow `{userId}_{productId}`, preventing duplicate saves at the database key level.
- Every document ID is checked against `^[a-zA-Z0-9_\-]+$` with a 128-character limit to stop oversized or malformed document ID attacks.

## 5. Protected Orders & Anti-Tampering
- Users can create an order only with status `Pending`, valid positive totals matching `subtotal + shippingFee`, and valid server timestamps (`request.time`).
- Once created, financial fields (`total`, `subtotal`, `shippingFee`, `items`, `orderNumber`, `paymentMethod`) are **immutable**.
- A shopper can only cancel their own `Pending` order; advancing to `Confirmed`, `Processing`, `Shipped`, or `Delivered` requires a verified admin (`email_verified == true`).
- `Delivered` and `Cancelled` orders are terminal-state locked against further edits.

## 6. Storage Security (`backend/storage.rules`)
- User profile photos are isolated to `/users/{userId}/profile/{fileName}`.
- Uploads must be authenticated, under `5 MB`, and strictly JPEG/PNG/WebP image MIME types.

## 7. Trusted Backend Cloud Functions (`backend/functions/`)
When deployed on Firebase Blaze plan, `createOrder` runs inside an atomic Firestore transaction that:
1. Checks the caller's Firebase ID token.
2. Reads product prices strictly from the database (ignoring any client-supplied price).
3. Verifies stock and deducts quantities atomically so overselling cannot happen.
4. Calculates shipping and totals server-side.

## 8. Secret Management
Private backend keys and service accounts are never committed to source control. Client web config contains only scoped public Firebase identifiers.

*Note: Always review and test security rules in the Firebase Emulator Suite before opening an app to broad public traffic.*
