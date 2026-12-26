import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, storage } from '../firebase/config';
import { productImageForColor } from '../constants/images';
import {
  buildCartItemId,
  buildWishlistEntryId,
  calculateOrderTotals,
  generateOrderNumber,
  generateTransactionRef,
  sanitizeText,
} from '../utils/validation';
import type {
  Address,
  CartItem,
  Order,
  OrderAddressSnapshot,
  OrderStatus,
  PaymentMethod,
  Product,
  UserProfile,
} from '../types';

export async function fetchProducts(): Promise<Product[]> {
  const snap = await getDocs(collection(db, 'products'));
  return snap.docs.map((item) => {
    const data = item.data();
    return {
      id: item.id,
      name: String(data.name || 'Untitled piece'),
      description: String(data.description || ''),
      material: String(data.material || 'Full-grain leather'),
      category: data.category as Product['category'],
      gender: data.gender as Product['gender'],
      price: Number(data.price || 0),
      sizes: Array.isArray(data.sizes) ? data.sizes.map(String) : ['One Size'],
      colors: Array.isArray(data.colors) ? data.colors.map(String) : ['Espresso'],
      stock: Math.max(0, Number(data.stock || 0)),
      images: Array.isArray(data.images) ? data.images.map(String) : ['bags'],
      featured: Boolean(data.featured),
      newArrival: Boolean(data.newArrival),
      createdAt: String(data.createdAt || new Date().toISOString()),
    };
  });
}

// ==================== AUTH ====================
export async function signUpWithEmail(fullName: string, email: string, password: string): Promise<User> {
  const stage = { current: 'createUser' as 'createUser' | 'updateProfile' | 'ensureUserProfile' };
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const safeName = sanitizeText(fullName, 80);
    stage.current = 'updateProfile';
    await updateProfile(cred.user, { displayName: safeName });
    stage.current = 'ensureUserProfile';
    await ensureUserProfile(cred.user, safeName);
    if (__DEV__) {
      console.log('[Auth] Signup completed', { uid: cred.user.uid });
    }
    return cred.user;
  } catch (error) {
    if (__DEV__) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code || 'unknown')
          : 'unknown';
      console.warn('[Auth] Signup failed', { stage: stage.current, code });
    }
    throw error;
  }
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  await ensureUserProfile(cred.user);
  return cred.user;
}

export async function sendResetEmail(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserProfile(user: User, overrideName?: string): Promise<void> {
  const userRef = doc(db, 'users', user.uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) {
    const displayName = sanitizeText(
      overrideName || user.displayName || user.email?.split('@')[0] || 'Client',
      80
    );
    await setDoc(userRef, {
      uid: user.uid,
      displayName,
      email: (user.email || '').trim().toLowerCase(),
      ...(user.photoURL ? { photoURL: user.photoURL.slice(0, 500) } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

export async function fetchProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function saveProfileUpdates(
  uid: string,
  updates: { displayName: string; phone?: string; photoURL?: string }
): Promise<void> {
  const cleanName = sanitizeText(updates.displayName, 80);
  const payload: Record<string, unknown> = {
    displayName: cleanName,
    updatedAt: serverTimestamp(),
  };
  if (updates.phone !== undefined) payload.phone = sanitizeText(updates.phone, 32);
  if (updates.photoURL) payload.photoURL = updates.photoURL.trim().slice(0, 500);

  await updateDoc(doc(db, 'users', uid), payload);
  if (auth.currentUser) {
    await updateProfile(auth.currentUser, {
      displayName: cleanName,
      ...(updates.photoURL ? { photoURL: updates.photoURL.trim().slice(0, 500) } : {}),
    });
  }
}

export async function uploadProfileAvatar(uid: string, localUri: string): Promise<string> {
  const response = await fetch(localUri);
  const blob = await response.blob();
  const storageRef = ref(storage, `users/${uid}/profile/avatar_${Date.now()}.jpg`);
  await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
  return getDownloadURL(storageRef);
}

// ==================== WISHLIST ====================
export async function addWishlistItem(userId: string, productId: string): Promise<void> {
  const id = buildWishlistEntryId(userId, productId);
  await setDoc(doc(db, 'wishlists', id), {
    userId,
    productId,
    createdAt: serverTimestamp(),
  });
}

export async function removeWishlistItem(userId: string, productId: string): Promise<void> {
  const id = buildWishlistEntryId(userId, productId);
  await deleteDoc(doc(db, 'wishlists', id));
}

// ==================== CART ====================
export async function upsertCartItem(
  userId: string,
  product: Product,
  size: string,
  color: string,
  quantity: number
): Promise<void> {
  const maxAllowed = Math.min(20, Math.floor(product.stock));
  if (maxAllowed < 1) {
    throw new Error(`${product.name} is currently out of stock.`);
  }

  const price = Number(product.price);
  if (!Number.isFinite(price) || price <= 0 || price > 50000) {
    throw new Error('Invalid product price.');
  }

  const cleanSize = sanitizeText(size, 24);
  const cleanColor = sanitizeText(color, 40);
  if (!cleanSize || !cleanColor) {
    throw new Error('Please choose both size and leather tone.');
  }

  const cleanName = sanitizeText(product.name, 120);
  if (cleanName.length < 2) {
    throw new Error('Invalid product details.');
  }

  const id = buildCartItemId(userId, product.id, cleanSize, cleanColor);
  const itemRef = doc(db, 'carts', id);
  const requestedQty = Math.max(1, Math.min(maxAllowed, Math.floor(quantity)));

  // Use a user-scoped list query instead of getDoc() on a potentially missing document,
  // because Firestore security rules deny get() when resource.data is null.
  const existingSnap = await getDocs(
    query(collection(db, 'carts'), where('userId', '==', userId), limit(50))
  );
  const existingDoc = existingSnap.docs.find((d) => d.id === id);

  if (existingDoc) {
    const currentQty = Math.max(0, Math.floor(Number(existingDoc.data().quantity || 0)));
    const nextQty = Math.max(1, Math.min(maxAllowed, currentQty + requestedQty));
    if (nextQty === currentQty) {
      throw new Error(`Maximum available quantity (${maxAllowed}) is already in your bag.`);
    }
    await updateDoc(itemRef, {
      quantity: nextQty,
      size: cleanSize,
      color: cleanColor,
      updatedAt: serverTimestamp(),
    });
  } else {
    const productImage = productImageForColor(product.images, cleanColor).slice(0, 500);
    await setDoc(itemRef, {
      userId,
      productId: product.id,
      productName: cleanName,
      productImage,
      unitPrice: price,
      size: cleanSize,
      color: cleanColor,
      quantity: requestedQty,
      updatedAt: serverTimestamp(),
    });
  }
}

export async function updateCartItemQty(
  cartItemId: string,
  quantity: number,
  maxQty = 20
): Promise<void> {
  const safeMax = Math.max(1, Math.min(20, Math.floor(maxQty)));
  await updateDoc(doc(db, 'carts', cartItemId), {
    quantity: Math.max(1, Math.min(safeMax, Math.floor(quantity))),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCartItem(cartItemId: string): Promise<void> {
  await deleteDoc(doc(db, 'carts', cartItemId));
}

export async function clearUserCart(userId: string): Promise<void> {
  const q = query(collection(db, 'carts'), where('userId', '==', userId), limit(50));
  const snap = await getDocs(q);
  if (snap.empty) return;
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

// ==================== ADDRESSES ====================
export async function saveUserAddress(
  userId: string,
  addr: Omit<Address, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const refDoc = existingId ? doc(db, 'addresses', existingId) : doc(collection(db, 'addresses'));
  const clean = {
    label: sanitizeText(addr.label, 40),
    fullName: sanitizeText(addr.fullName, 80),
    phone: sanitizeText(addr.phone, 32),
    street: sanitizeText(addr.street, 180),
    city: sanitizeText(addr.city, 80),
    postalCode: sanitizeText(addr.postalCode, 20),
    country: sanitizeText(addr.country, 80),
    isDefault: Boolean(addr.isDefault),
    updatedAt: serverTimestamp(),
  };

  if (clean.isDefault) {
    const existing = await getDocs(query(collection(db, 'addresses'), where('userId', '==', userId)));
    const batch = writeBatch(db);
    existing.docs.forEach((item) => {
      if (item.id !== existingId && item.data().isDefault) batch.update(item.ref, { isDefault: false, updatedAt: serverTimestamp() });
    });
    await batch.commit();
  }

  if (existingId) {
    await updateDoc(refDoc, clean);
  } else {
    await setDoc(refDoc, { ...clean, userId, createdAt: serverTimestamp() });
  }
  return refDoc.id;
}

export async function removeUserAddress(addressId: string): Promise<void> {
  await deleteDoc(doc(db, 'addresses', addressId));
}

// ==================== ORDERS ====================
export async function createUserOrder(params: {
  userId: string;
  cartItems: CartItem[];
  catalog: Product[];
  shippingAddress: OrderAddressSnapshot;
  paymentMethod: PaymentMethod;
  notes?: string;
}): Promise<Order> {
  const { userId, cartItems, catalog, shippingAddress, paymentMethod, notes } = params;

  const verifiedItems = await Promise.all(
    cartItems.map(async (item) => {
      let authoritativePrice: number | null = null;
      let authoritativeName = item.productName;
      let authoritativeImage = item.productImage || 'bags';
      let authoritativeStock: number | null = null;

      try {
        const prodSnap = await getDoc(doc(db, 'products', item.productId));
        if (prodSnap.exists()) {
          const data = prodSnap.data();
          authoritativePrice = Number(data.price);
          authoritativeName = String(data.name || authoritativeName);
          authoritativeStock = Number(data.stock ?? 0);
          if (Array.isArray(data.images) && data.images.length > 0) {
            authoritativeImage = String(data.images[0]);
          }
        }
      } catch {
        // Firestore catalog may not be seeded yet; fall through to canonical local catalog
      }

      const catalogMatch = catalog.find((p) => p.id === item.productId);
      if (authoritativePrice === null) {
        if (!catalogMatch) {
          throw new Error(`Product "${item.productName}" is no longer available.`);
        }
        authoritativePrice = catalogMatch.price;
        authoritativeName = catalogMatch.name;
        authoritativeImage = catalogMatch.images[0] || authoritativeImage;
        authoritativeStock = catalogMatch.stock;
      }

      const qty = Math.floor(item.quantity);
      if (qty < 1 || qty > 20) {
        throw new Error(`Invalid quantity for "${authoritativeName}".`);
      }
      if (authoritativeStock !== null && authoritativeStock < qty) {
        throw new Error(`Only ${authoritativeStock} unit(s) of "${authoritativeName}" are in stock.`);
      }

      const lineTotal = Math.round(authoritativePrice * qty * 100) / 100;
      return {
        productId: item.productId,
        productName: sanitizeText(authoritativeName, 120),
        productImage: authoritativeImage,
        unitPrice: authoritativePrice,
        size: sanitizeText(item.size, 24),
        color: sanitizeText(item.color, 40),
        quantity: qty,
        lineTotal,
      };
    })
  );

  const totals = calculateOrderTotals(verifiedItems);
  const orderNumber = generateOrderNumber();
  const transactionRef = generateTransactionRef(paymentMethod);
  const paymentStatus: 'pending_cod' | 'demo_paid' =
    paymentMethod === 'demo_card' ? 'demo_paid' : 'pending_cod';

  const cleanAddr: OrderAddressSnapshot = {
    ...(shippingAddress.label ? { label: sanitizeText(shippingAddress.label, 40) } : {}),
    fullName: sanitizeText(shippingAddress.fullName, 80),
    phone: sanitizeText(shippingAddress.phone, 32),
    street: sanitizeText(shippingAddress.street, 180),
    city: sanitizeText(shippingAddress.city, 80),
    postalCode: sanitizeText(shippingAddress.postalCode, 20),
    country: sanitizeText(shippingAddress.country, 80),
  };

  const orderDocRef = doc(collection(db, 'orders'));
  const payload = {
    userId,
    orderNumber,
    items: verifiedItems,
    shippingAddress: cleanAddr,
    paymentMethod,
    paymentStatus,
    transactionRef,
    subtotal: totals.subtotal,
    shippingFee: totals.shippingFee,
    total: totals.total,
    status: 'Pending' as OrderStatus,
    ...(notes && notes.trim() ? { notes: sanitizeText(notes, 300) } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(orderDocRef, payload);
  await clearUserCart(userId);

  return {
    id: orderDocRef.id,
    ...payload,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function cancelPendingOrder(orderId: string): Promise<void> {
  await updateDoc(doc(db, 'orders', orderId), {
    status: 'Cancelled',
    updatedAt: serverTimestamp(),
  });
}
