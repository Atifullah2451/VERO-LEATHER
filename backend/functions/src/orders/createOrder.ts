import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  isValidDocId,
  sanitize,
} from '../utils/validators';

interface IncomingCartItem {
  productId: string;
  size: string;
  color: string;
  quantity: number;
}

interface IncomingAddress {
  label?: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

/**
 * Trusted server-side order creation callable function.
 * - Verifies Firebase Auth token.
 * - Never trusts client-submitted prices or totals.
 * - Validates and decrements product stock atomically in a Firestore transaction.
 * - Rejects raw card numbers or sensitive payment fields.
 */
export const createOrder = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication is required to place an order.');
  }

  const uid = request.auth.uid;
  const data = request.data as Record<string, unknown>;

  // Block accidental card data submission immediately
  if ('cardNumber' in data || 'cvv' in data || 'expiry' in data) {
    throw new HttpsError('invalid-argument', 'Card details must never be sent to or stored on the server.');
  }

  const items = data.items as IncomingCartItem[] | undefined;
  const paymentMethod = data.paymentMethod;
  const addr = data.shippingAddress as IncomingAddress | undefined;
  const notes = typeof data.notes === 'string' ? sanitize(data.notes, 300) : '';

  if (!Array.isArray(items) || items.length < 1 || items.length > 25) {
    throw new HttpsError('invalid-argument', 'Order must contain between 1 and 25 items.');
  }
  if (paymentMethod !== 'cod' && paymentMethod !== 'demo_card') {
    throw new HttpsError('invalid-argument', 'Unsupported payment method.');
  }
  if (!addr || sanitize(addr.fullName, 80).length < 2 || sanitize(addr.street, 180).length < 4) {
    throw new HttpsError('invalid-argument', 'Complete delivery address is required.');
  }

  const db = admin.firestore();

  return db.runTransaction(async (tx) => {
    let subtotal = 0;
    const verifiedItems: Array<Record<string, unknown>> = [];

    for (const raw of items) {
      if (!isValidDocId(raw.productId)) {
        throw new HttpsError('invalid-argument', 'Invalid product identifier.');
      }
      const qty = Math.floor(Number(raw.quantity));
      if (!Number.isFinite(qty) || qty < 1 || qty > 20) {
        throw new HttpsError('invalid-argument', 'Each item quantity must be between 1 and 20.');
      }

      const prodRef = db.collection('products').doc(raw.productId);
      const prodSnap = await tx.get(prodRef);
      if (!prodSnap.exists) {
        throw new HttpsError('not-found', `Product ${raw.productId} no longer exists.`);
      }

      const prod = prodSnap.data()!;
      const stock = Number(prod.stock || 0);
      if (stock < qty) {
        throw new HttpsError(
          'failed-precondition',
          `Only ${stock} unit(s) of ${prod.name} are currently available.`
        );
      }

      // Compute price strictly from authoritative Firestore document
      const unitPrice = Number(prod.price);
      const lineTotal = Math.round(unitPrice * qty * 100) / 100;
      subtotal = Math.round((subtotal + lineTotal) * 100) / 100;

      tx.update(prodRef, { stock: stock - qty });

      verifiedItems.push({
        productId: raw.productId,
        productName: sanitize(prod.name, 120),
        productImage: Array.isArray(prod.images) ? String(prod.images[0] || '') : '',
        unitPrice,
        size: sanitize(raw.size, 24),
        color: sanitize(raw.color, 40),
        quantity: qty,
        lineTotal,
      });
    }

    const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const total = Math.round((subtotal + shippingFee) * 100) / 100;
    const orderNumber = `VL-${Date.now().toString(36).toUpperCase()}`;
    const transactionRef = `${paymentMethod === 'cod' ? 'COD' : 'DEMO'}-${Math.random()
      .toString(36)
      .slice(2, 10)
      .toUpperCase()}`;

    const orderRef = db.collection('orders').doc();
    const orderDoc = {
      userId: uid,
      orderNumber,
      items: verifiedItems,
      shippingAddress: {
        ...(addr.label ? { label: sanitize(addr.label, 40) } : {}),
        fullName: sanitize(addr.fullName, 80),
        phone: sanitize(addr.phone, 32),
        street: sanitize(addr.street, 180),
        city: sanitize(addr.city, 80),
        postalCode: sanitize(addr.postalCode, 20),
        country: sanitize(addr.country, 80),
      },
      paymentMethod,
      paymentStatus: paymentMethod === 'demo_card' ? 'demo_paid' : 'pending_cod',
      transactionRef,
      subtotal,
      shippingFee,
      total,
      status: 'Pending',
      ...(notes ? { notes } : {}),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    tx.set(orderRef, orderDoc);

    return {
      orderId: orderRef.id,
      orderNumber,
      transactionRef,
      subtotal,
      shippingFee,
      total,
      status: 'Pending',
    };
  });
});
