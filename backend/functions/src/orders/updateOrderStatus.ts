import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import { ALLOWED_STATUS_TRANSITIONS, isValidDocId } from '../utils/validators';

/**
 * Privileged order fulfillment status update function.
 * Enforces verified admin role and valid state-machine transitions.
 */
export const updateOrderStatus = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }

  const emailVerified = request.auth.token.email_verified === true;
  const db = admin.firestore();
  const adminDoc = await db.collection('admins').doc(request.auth.uid).get();
  const isAdmin =
    emailVerified && (request.auth.token.email === 'atifullah7387@gmail.com' || adminDoc.exists);

  if (!isAdmin) {
    throw new HttpsError('permission-denied', 'Only verified administrators may update order statuses.');
  }

  const { orderId, nextStatus } = request.data as { orderId?: string; nextStatus?: string };
  if (!isValidDocId(orderId) || typeof nextStatus !== 'string') {
    throw new HttpsError('invalid-argument', 'Valid orderId and nextStatus are required.');
  }

  const ref = db.collection('orders').doc(orderId);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) {
      throw new HttpsError('not-found', 'Order not found.');
    }
    const currentStatus = String(snap.data()!.status || 'Pending');
    const allowed = ALLOWED_STATUS_TRANSITIONS[currentStatus] || [];
    if (!allowed.includes(nextStatus)) {
      throw new HttpsError(
        'failed-precondition',
        `Cannot transition order from ${currentStatus} to ${nextStatus}.`
      );
    }

    tx.update(ref, {
      status: nextStatus,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { orderId, previousStatus: currentStatus, status: nextStatus };
  });
});
