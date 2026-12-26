import type { CartItem, OrderAddressSnapshot, Product } from '../types';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^[0-9+\-()\s]{6,32}$/;
export const FREE_SHIPPING_THRESHOLD = 300;
export const FLAT_SHIPPING_FEE = 18;

export function sanitizeText(value: string, maxLength = 240): string {
  return value.replace(/[<>]/g, '').trim().slice(0, maxLength);
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 5 && trimmed.length <= 160 && EMAIL_REGEX.test(trimmed);
}

export function isValidPassword(password: string): { valid: boolean; message?: string } {
  if (password.length < 8) return { valid: false, message: 'Password must be at least 8 characters long.' };
  if (!/[A-Z]/.test(password)) return { valid: false, message: 'Include at least one uppercase letter.' };
  if (!/[0-9]/.test(password)) return { valid: false, message: 'Include at least one number.' };
  return { valid: true };
}

export function validateSignup(
  fullName: string,
  email: string,
  password: string,
  confirmPassword: string
): string | null {
  if (sanitizeText(fullName, 80).length < 2) return 'Please enter your full name (at least 2 characters).';
  if (!isValidEmail(email)) return 'Please enter a valid email address.';
  const pw = isValidPassword(password);
  if (!pw.valid) return pw.message || 'Please choose a stronger password.';
  if (password !== confirmPassword) return 'Passwords do not match.';
  return null;
}

export function validateAddress(addr: Partial<OrderAddressSnapshot> & { label?: string }): string | null {
  if (addr.label !== undefined && sanitizeText(addr.label, 40).length < 2) {
    return 'Address label must be at least 2 characters.';
  }
  if (!addr.fullName || sanitizeText(addr.fullName, 80).length < 2) return 'Enter recipient full name.';
  if (!addr.phone || !PHONE_REGEX.test(addr.phone.trim())) return 'Enter a valid phone number.';
  if (!addr.street || sanitizeText(addr.street, 180).length < 4) return 'Enter a complete street address.';
  if (!addr.city || sanitizeText(addr.city, 80).length < 2) return 'Enter city name.';
  if (!addr.postalCode || sanitizeText(addr.postalCode, 20).length < 2) return 'Enter postal code.';
  if (!addr.country || sanitizeText(addr.country, 80).length < 2) return 'Enter country name.';
  return null;
}

export function validateDemoCardFields(
  holderName: string,
  cardNumber: string,
  expiry: string,
  cvv: string
): string | null {
  if (sanitizeText(holderName, 80).length < 2) return 'Enter the name printed on the test card.';
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 12 || digits.length > 19) return 'Enter a 12–19 digit demo card number.';
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry.trim())) return 'Expiry must use MM/YY format.';
  if (!/^\d{3,4}$/.test(cvv.trim())) return 'Test CVV must be 3 or 4 digits.';
  return null;
}

export function calculateOrderTotals(items: Pick<CartItem, 'unitPrice' | 'quantity'>[]) {
  const raw = items.reduce((sum, i) => sum + Math.max(0, i.unitPrice) * Math.max(0, Math.floor(i.quantity)), 0);
  const subtotal = Math.round(raw * 100) / 100;
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const total = Math.round((subtotal + shippingFee) * 100) / 100;
  const freeShippingRemaining = Math.max(0, Math.round((FREE_SHIPPING_THRESHOLD - subtotal) * 100) / 100);
  return { subtotal, shippingFee, total, freeShippingRemaining };
}

export function validateCartStock(items: CartItem[], catalog: Product[]): string | null {
  if (items.length === 0) return 'Your bag is empty.';
  for (const item of items) {
    const product = catalog.find((p) => p.id === item.productId);
    if (!product) return `${item.productName} is no longer available.`;
    if (product.stock < 1) return `${product.name} is out of stock.`;
    if (item.quantity > product.stock) return `Only ${product.stock} of ${product.name} left in stock.`;
  }
  return null;
}

export function makeSafeSlug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'default';
}

export function buildCartItemId(userId: string, productId: string, size: string, color: string): string {
  return `${userId}_${productId}_${makeSafeSlug(size)}_${makeSafeSlug(color)}`.slice(0, 128);
}

export function buildWishlistEntryId(userId: string, productId: string): string {
  return `${userId}_${productId}`.slice(0, 128);
}

export function generateOrderNumber(): string {
  const now = new Date();
  const y = String(now.getUTCFullYear()).slice(-2);
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `VL-${y}${m}${d}-${rand}`;
}

export function generateTransactionRef(method: 'cod' | 'demo_card'): string {
  const prefix = method === 'cod' ? 'COD' : 'DEMO';
  return `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
}
