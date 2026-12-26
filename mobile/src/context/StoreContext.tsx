import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db, getFriendlyErrorMessage, testFirebaseConnection } from '../firebase/config';
import { CATEGORIES, INITIAL_PRODUCTS } from '../data/catalog';
import {
  addWishlistItem,
  cancelPendingOrder,
  clearUserCart,
  createUserOrder,
  deleteCartItem,
  fetchProfile,
  fetchProducts,
  removeUserAddress,
  removeWishlistItem,
  saveProfileUpdates,
  saveUserAddress,
  sendResetEmail,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
  updateCartItemQty,
  uploadProfileAvatar,
  upsertCartItem,
} from '../services/firebaseService';
import type {
  Address,
  CartItem,
  Category,
  Order,
  OrderAddressSnapshot,
  PaymentMethod,
  Product,
  ProductFilterState,
  UserProfile,
} from '../types';
import { buildCartItemId } from '../utils/validation';
import { PRODUCT_PHOTO_PLACEHOLDER, productImageForColor } from '../constants/images';

const GUEST_CART_KEY = 'vero_mobile_guest_cart_v1';
const GUEST_WISHLIST_KEY = 'vero_mobile_guest_wishlist_v1';
const ONBOARDING_KEY = 'vero_mobile_onboarding_seen_v1';
const LOCAL_PRODUCT_IMAGES = new Map(INITIAL_PRODUCTS.map((product) => [product.id, product.images]));

interface StoreContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  hasSeenOnboarding: boolean;
  completeOnboarding: () => Promise<void>;

  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfileInfo: (updates: { displayName: string; phone?: string; localAvatarUri?: string }) => Promise<void>;

  products: Product[];
  categories: Category[];
  filters: ProductFilterState;
  setFilters: React.Dispatch<React.SetStateAction<ProductFilterState>>;
  resetFilters: () => void;

  wishlistIds: string[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  cartLoading: boolean;
  cartError: string | null;
  retryCartSync: () => void;
  addToCart: (product: Product, size: string, color: string, quantity: number) => Promise<void>;
  updateQty: (cartItemId: string, quantity: number) => Promise<void>;
  removeCartItem: (cartItemId: string) => Promise<void>;
  clearCart: () => Promise<void>;

  addresses: Address[];
  saveAddress: (addr: Omit<Address, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<string | null>;
  deleteAddress: (id: string) => Promise<void>;

  // Checkout draft passed cleanly between Checkout -> Payment -> Success screens
  checkoutAddress: OrderAddressSnapshot | null;
  setCheckoutAddress: (addr: OrderAddressSnapshot | null) => void;
  checkoutNotes: string;
  setCheckoutNotes: (notes: string) => void;
  orders: Order[];
  lastOrder: Order | null;
  placeOrder: (paymentMethod: PaymentMethod) => Promise<Order>;
  cancelOrder: (orderId: string) => Promise<void>;
}

const DEFAULT_FILTERS: ProductFilterState = {
  search: '',
  gender: 'all',
  category: 'all',
  size: 'all',
  color: 'all',
  minPrice: '',
  maxPrice: '',
  sortBy: 'featured',
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  const [filters, setFilters] = useState<ProductFilterState>(DEFAULT_FILTERS);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [cartError, setCartError] = useState<string | null>(null);
  const [cartSyncKey, setCartSyncKey] = useState(0);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [checkoutAddress, setCheckoutAddress] = useState<OrderAddressSnapshot | null>(null);
  const [checkoutNotes, setCheckoutNotes] = useState('');
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);

  useEffect(() => {
    testFirebaseConnection().catch(() => {});
    fetchProducts()
      .then((remoteProducts) => {
        if (remoteProducts.length > 0) {
          setProducts(
            remoteProducts.map((product) => {
              const localProduct = INITIAL_PRODUCTS.find((candidate) => candidate.id === product.id);
              const localImages = LOCAL_PRODUCT_IMAGES.get(product.id) || [PRODUCT_PHOTO_PLACEHOLDER];
              const preferredColor = localProduct?.colors[0];
              const matchingRemoteColor = product.colors.find(
                (color) => color.toLowerCase() === preferredColor?.toLowerCase()
              );
              return {
                ...product,
                colors: preferredColor
                  ? [
                      matchingRemoteColor || preferredColor,
                      ...product.colors.filter(
                        (color) => color.toLowerCase() !== preferredColor.toLowerCase()
                      ),
                    ]
                  : product.colors,
                images: localImages,
              };
            })
          );
        }
      })
      .catch(() => {
        // The local catalog keeps the boutique usable when Firestore is empty or offline.
      });
    AsyncStorage.getItem(ONBOARDING_KEY)
      .then((v) => setHasSeenOnboarding(v === 'true'))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const data = await fetchProfile(nextUser.uid);
          setProfile(
            data || {
              uid: nextUser.uid,
              displayName: nextUser.displayName || nextUser.email?.split('@')[0] || 'Client',
              email: nextUser.email || '',
              photoURL: nextUser.photoURL || undefined,
            }
          );
        } catch {
          setProfile({
            uid: nextUser.uid,
            displayName: nextUser.displayName || nextUser.email?.split('@')[0] || 'Client',
            email: nextUser.email || '',
          });
        }
      } else {
        setProfile(null);
        setAddresses([]);
        setOrders([]);
        setCartError(null);
        setCartLoading(true);
        try {
          const savedCart = await AsyncStorage.getItem(GUEST_CART_KEY);
          const savedWish = await AsyncStorage.getItem(GUEST_WISHLIST_KEY);
          setCart(savedCart ? JSON.parse(savedCart) : []);
          setWishlistIds(savedWish ? JSON.parse(savedWish) : []);
        } catch {
          setCart([]);
          setWishlistIds([]);
          setCartError('Could not load your saved bag.');
        } finally {
          setCartLoading(false);
        }
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;

    setCartLoading(true);
    setCartError(null);

    const unsubWish = onSnapshot(
      query(collection(db, 'wishlists'), where('userId', '==', uid), limit(100)),
      (snap) => setWishlistIds(snap.docs.map((d) => String(d.data().productId))),
      () => {}
    );

    const unsubCart = onSnapshot(
      query(collection(db, 'carts'), where('userId', '==', uid), limit(50)),
      (snap) => {
        setCart(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CartItem, 'id'>) })));
        setCartError(null);
        setCartLoading(false);
      },
      (err) => {
        setCartError(getFriendlyErrorMessage(err));
        setCartLoading(false);
      }
    );

    const unsubAddr = onSnapshot(
      query(collection(db, 'addresses'), where('userId', '==', uid), limit(25)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Address, 'id'>) }));
        list.sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
        setAddresses(list);
      },
      () => {}
    );

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), where('userId', '==', uid), limit(50)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }));
        list.sort((a, b) => {
          const ta = a.createdAt && typeof a.createdAt === 'object' && 'toMillis' in a.createdAt
            ? (a.createdAt as { toMillis: () => number }).toMillis()
            : new Date(String(a.createdAt || 0)).getTime();
          const tb = b.createdAt && typeof b.createdAt === 'object' && 'toMillis' in b.createdAt
            ? (b.createdAt as { toMillis: () => number }).toMillis()
            : new Date(String(b.createdAt || 0)).getTime();
          return tb - ta;
        });
        setOrders(list);
      },
      () => {}
    );

    return () => {
      unsubWish();
      unsubCart();
      unsubAddr();
      unsubOrders();
    };
  }, [authReady, uid, cartSyncKey]);

  const retryCartSync = useCallback(() => {
    setCartSyncKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (!authReady || uid) return;
    AsyncStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart)).catch(() => {});
  }, [cart, authReady, uid]);

  useEffect(() => {
    if (!authReady || uid) return;
    AsyncStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(wishlistIds)).catch(() => {});
  }, [wishlistIds, authReady, uid]);

  const completeOnboarding = useCallback(async () => {
    setHasSeenOnboarding(true);
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
  }, []);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);
  const isWishlisted = useCallback((id: string) => wishlistIds.includes(id), [wishlistIds]);
  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlistIds.includes(productId);
      if (uid) {
        if (exists) await removeWishlistItem(uid, productId);
        else await addWishlistItem(uid, productId);
      } else {
        setWishlistIds((prev) => (exists ? prev.filter((id) => id !== productId) : [...prev, productId]));
      }
    },
    [uid, wishlistIds]
  );

  const addToCart = useCallback(
    async (product: Product, size: string, color: string, quantity: number) => {
      const maxAllowed = Math.min(20, Math.floor(product.stock));
      if (maxAllowed < 1) {
        throw new Error(`${product.name} is currently out of stock.`);
      }
      const requestedQty = Math.max(1, Math.min(maxAllowed, Math.floor(quantity)));
      if (uid) {
        await upsertCartItem(uid, product, size, color, requestedQty);
        setCartError(null);
      } else {
        const id = buildCartItemId('guest', product.id, size, color);
        const existing = cart.find((i) => i.id === id);
        if (existing && existing.quantity >= maxAllowed) {
          throw new Error(`Maximum available quantity (${maxAllowed}) is already in your bag.`);
        }
        setCart((prev) => {
          const idx = prev.findIndex((i) => i.id === id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = { ...copy[idx], quantity: Math.min(maxAllowed, copy[idx].quantity + requestedQty) };
            return copy;
          }
          return [
            ...prev,
            {
              id,
              productId: product.id,
              productName: product.name,
              productImage: productImageForColor(product.images, color),
              unitPrice: product.price,
              size,
              color,
              quantity: requestedQty,
            },
          ];
        });
      }
    },
    [uid, cart]
  );

  const updateQty = useCallback(
    async (cartItemId: string, quantity: number) => {
      const currentItem = cart.find((i) => i.id === cartItemId);
      const product = currentItem ? products.find((p) => p.id === currentItem.productId) : undefined;
      const maxQty = Math.max(1, Math.min(20, product ? Math.floor(product.stock) : 20));
      const clamped = Math.max(1, Math.min(maxQty, Math.floor(quantity)));
      if (currentItem && currentItem.quantity === clamped) return;
      if (uid) {
        await updateCartItemQty(cartItemId, clamped, maxQty);
      } else {
        setCart((prev) => prev.map((i) => (i.id === cartItemId ? { ...i, quantity: clamped } : i)));
      }
    },
    [uid, cart, products]
  );

  const removeCartItem = useCallback(
    async (cartItemId: string) => {
      if (uid) {
        await deleteCartItem(cartItemId);
      } else {
        setCart((prev) => prev.filter((i) => i.id !== cartItemId));
      }
    },
    [uid]
  );

  const clearCart = useCallback(async () => {
    if (uid) {
      await clearUserCart(uid);
    } else {
      setCart([]);
    }
  }, [uid]);

  const updateProfileInfo = useCallback(
    async (updates: { displayName: string; phone?: string; localAvatarUri?: string }) => {
      if (!uid) throw new Error('Sign in required.');
      let photoURL: string | undefined;
      if (updates.localAvatarUri) {
        photoURL = await uploadProfileAvatar(uid, updates.localAvatarUri);
      }
      await saveProfileUpdates(uid, {
        displayName: updates.displayName,
        phone: updates.phone,
        photoURL,
      });
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: updates.displayName,
              ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
              ...(photoURL ? { photoURL } : {}),
            }
          : prev
      );
    },
    [uid]
  );

  const saveAddress = useCallback(
    async (addr: Omit<Address, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, existingId?: string) => {
      if (!uid) return null;
      return saveUserAddress(uid, addr, existingId);
    },
    [uid]
  );

  const deleteAddress = useCallback(async (id: string) => {
    await removeUserAddress(id);
  }, []);

  const placeOrder = useCallback(
    async (paymentMethod: PaymentMethod) => {
      if (!uid) throw new Error('Please sign in to place an order.');
      if (!checkoutAddress) throw new Error('Missing delivery address.');
      const created = await createUserOrder({
        userId: uid,
        cartItems: cart,
        catalog: products,
        shippingAddress: checkoutAddress,
        paymentMethod,
        notes: checkoutNotes,
      });
      setLastOrder(created);
      setCheckoutNotes('');
      return created;
    },
    [uid, checkoutAddress, cart, checkoutNotes, products]
  );

  const cancelOrder = useCallback(async (orderId: string) => {
    await cancelPendingOrder(orderId);
  }, []);

  const value: StoreContextValue = {
    user,
    profile,
    authReady,
    hasSeenOnboarding,
    completeOnboarding,
    login: async (email, pw) => {
      await signInWithEmail(email, pw);
    },
    signup: async (name, email, pw) => {
      await signUpWithEmail(name, email, pw);
    },
    forgotPassword: async (email) => {
      await sendResetEmail(email);
    },
    logout: async () => {
      await signOutUser();
    },
    updateProfileInfo,
    products,
    categories: CATEGORIES,
    filters,
    setFilters,
    resetFilters,
    wishlistIds,
    isWishlisted,
    toggleWishlist,
    cart,
    cartCount,
    cartLoading,
    cartError,
    retryCartSync,
    addToCart,
    updateQty,
    removeCartItem,
    clearCart,
    addresses,
    saveAddress,
    deleteAddress,
    checkoutAddress,
    setCheckoutAddress,
    checkoutNotes,
    setCheckoutNotes,
    orders,
    lastOrder,
    placeOrder,
    cancelOrder,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
