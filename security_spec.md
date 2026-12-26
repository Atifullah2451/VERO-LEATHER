# VERO LEATHER — Security Specification (Phase 0 TDD)

## 1. Core Data Invariants
1. **Default Deny**: Every Firestore path not explicitly permitted is denied.
2. **User Isolation (PII)**: A user can read, list, create, update, or delete only their own `users/{userId}`, `wishlists/{entryId}`, `carts/{cartItemId}`, `addresses/{addressId}`, and `orders/{orderId}` records.
3. **Catalog Protection**: `products/` and `categories/` are publicly readable for storefront browsing, and writable only by a verified admin (`email_verified == true`).
4. **No Passwords or Card Numbers**: `users/` rejects shadow fields (`password`, `role`, `isAdmin`). `orders/` rejects card fields (`cardNumber`, `cvv`, `expiry`).
5. **Strict Order Integrity**: Client-created orders must start in `status == "Pending"`, have `subtotal > 0`, `shippingFee >= 0`, `total == subtotal + shippingFee`, bounded `items.size() <= 25`, and immutable `orderNumber`, `userId`, `total`, `paymentMethod`, and `createdAt`.
6. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` (server timestamp).
7. **ID Poisoning Guard**: Every document ID path variable is constrained to `^[a-zA-Z0-9_\-]+$` and `<= 128` characters.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Profile Create**: User A writes `/users/userB` with `uid: "userB"`. Expected: `PERMISSION_DENIED`.
2. **Privilege Escalation Shadow Field**: User A writes `/users/userA` adding `isAdmin: true` or `role: "admin"`. Expected: `PERMISSION_DENIED`.
3. **Password Field Leakage**: User A writes `/users/userA` containing `password: "secret123"`. Expected: `PERMISSION_DENIED`.
4. **Cross-User Wishlist Read**: User A queries `/wishlists` where `userId == "userB"`. Expected: `PERMISSION_DENIED`.
5. **Duplicate/Poisoned Wishlist ID**: User A creates `/wishlists/random_id` with `userId: "userB"`. Expected: `PERMISSION_DENIED`.
6. **Cross-User Cart Tampering**: User A updates `/carts/userB_item` changing `quantity: 99`. Expected: `PERMISSION_DENIED`.
7. **Negative Cart Quantity**: User A writes `/carts/userA_item` with `quantity: -3`. Expected: `PERMISSION_DENIED`.
8. **Unauthorized Product Price Tampering**: Non-admin user updates `/products/jacket-01` setting `price: 1`. Expected: `PERMISSION_DENIED`.
9. **Card Data Storage Attack**: User A creates `/orders/ord1` including `cardNumber: "4242..."`. Expected: `PERMISSION_DENIED`.
10. **Order Total Manipulation**: User A creates `/orders/ord1` with `subtotal: 400`, `shippingFee: 0`, `total: 10`. Expected: `PERMISSION_DENIED`.
11. **Order Status Shortcut**: User A updates their own order from `Pending` to `Delivered`. Expected: `PERMISSION_DENIED`.
12. **Spoofed Admin Email (Unverified)**: User signs in with `atifullah7387@gmail.com` where `email_verified == false` and writes `/products/x`. Expected: `PERMISSION_DENIED`.
