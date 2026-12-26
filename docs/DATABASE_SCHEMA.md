# VERO LEATHER — Cloud Firestore Database Schema

All schemas mirror `/firebase-blueprint.json`.

## Collections

### 1. `users/{userId}`
Private customer profile (never contains passwords).
- `uid` (`string`, immutable): Matches Firebase Auth UID.
- `displayName` (`string`, 2–80 chars)
- `email` (`string`, valid email format, immutable by client)
- `phone` (`string`, optional, max 32 chars)
- `photoURL` (`string`, optional, max 500 chars)
- `createdAt` / `updatedAt` (`timestamp`, strictly validated against `request.time`)

### 2. `categories/{categoryId}`
Public read-only taxonomy (`Leather Jackets`, `Leather Bags`, `Leather Shoes`, `Leather Belts`, `Leather Wallets`).
- `id`, `name`, `slug`, `gender`, `description`, `imageUrl`, `sortOrder`

### 3. `products/{productId}`
Public read-only product catalog (28 leather goods across Men & Women).
- `id`, `name`, `description`, `material`, `category`, `gender` (`men` | `women`), `price` (`> 0`), `sizes` (`list`), `colors` (`list`), `stock` (`>= 0`), `images` (`list`), `featured` (`bool`), `newArrival` (`bool`), `createdAt` (`timestamp`)

### 4. `wishlists/{userId}_{productId}`
Deterministic composite document ID guarantees zero duplicate wishlist entries per user.
- `userId`, `productId`, `createdAt`

### 5. `carts/{cartItemId}`
User-scoped persistent shopping bag line items.
- `userId`, `productId`, `productName`, `productImage`, `unitPrice`, `size`, `color`, `quantity` (1–20), `updatedAt`

### 6. `addresses/{addressId}`
User-scoped saved delivery addresses.
- `userId`, `label`, `fullName`, `phone`, `street`, `city`, `postalCode`, `country`, `isDefault`, `createdAt`, `updatedAt`

### 7. `orders/{orderId}`
Customer orders with immutable financials and protected fulfillment statuses.
- `userId`, `orderNumber` (`^VL-[A-Z0-9\-]+$`), `items` (`list`, 1–25 maps), `shippingAddress` (`map`), `paymentMethod` (`cod` | `demo_card`), `paymentStatus` (`pending_cod` | `demo_paid`), `transactionRef`, `subtotal`, `shippingFee`, `total`, `status` (`Pending` | `Confirmed` | `Processing` | `Shipped` | `Delivered` | `Cancelled`), `notes` (optional), `createdAt`, `updatedAt`
