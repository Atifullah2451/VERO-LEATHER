# VERO LEATHER — Cloud Functions API Documentation

## 1. `createOrder` (HTTPS Callable v2)
Location: `backend/functions/src/orders/createOrder.ts`

### Authentication
Requires a valid Firebase Auth ID token (`request.auth != null`).

### Request Payload
```json
{
  "items": [
    { "productId": "m-jkt-01", "size": "M", "color": "Dark Espresso", "quantity": 1 }
  ],
  "shippingAddress": {
    "label": "Home",
    "fullName": "Alex Mercer",
    "phone": "+1 555 234 5678",
    "street": "128 Mercer St",
    "city": "New York",
    "postalCode": "10012",
    "country": "United States"
  },
  "paymentMethod": "cod",
  "notes": "Leave at front desk"
}
```

### Security & Business Logic
- Rejects payloads containing `cardNumber`, `cvv`, or `expiry`.
- Validates `items` count (1–25) and `quantity` (1–20 per item).
- Runs a Firestore transaction to read authoritative `products/{productId}` prices and deduct `stock`.
- Applies complimentary shipping at `$300` subtotal, otherwise `$18`.

### Response Payload
```json
{
  "orderId": "abc123",
  "orderNumber": "VL-M9K3X2",
  "transactionRef": "COD-A8F19B2C",
  "subtotal": 685,
  "shippingFee": 0,
  "total": 685,
  "status": "Pending"
}
```

---

## 2. `updateOrderStatus` (HTTPS Callable v2)
Location: `backend/functions/src/orders/updateOrderStatus.ts`

### Authorization
Requires a verified administrator (`request.auth.token.email_verified == true` and matching admin email or document in `/admins/{uid}`).

### Allowed State Transitions
- `Pending` → `Confirmed` | `Cancelled`
- `Confirmed` → `Processing` | `Cancelled`
- `Processing` → `Shipped` | `Cancelled`
- `Shipped` → `Delivered`
- `Delivered` / `Cancelled` → terminal (no further transitions)
