import * as admin from 'firebase-admin';

admin.initializeApp();

export { createOrder } from './orders/createOrder';
export { updateOrderStatus } from './orders/updateOrderStatus';
