export type Gender = 'men' | 'women';

export type CategoryName =
  | 'Leather Jackets'
  | 'Leather Shoes'
  | 'Leather Belts'
  | 'Leather Wallets'
  | 'Leather Bags';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'cod' | 'demo_card';
export type PaymentStatus = 'pending_cod' | 'demo_paid';

export type AssetKey = 'hero' | 'jackets' | 'bags' | 'shoes' | 'wallets' | 'atelier';

export interface Category {
  id: string;
  name: CategoryName;
  slug: string;
  gender: Gender | 'unisex';
  description: string;
  imageKey: AssetKey;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  material: string;
  category: CategoryName;
  gender: Gender;
  price: number;
  sizes: string[];
  colors: string[];
  stock: number;
  images: string[];
  featured: boolean;
  newArrival: boolean;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  photoURL?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  id: string;
  userId?: string;
  productId: string;
  productName: string;
  productImage: string;
  unitPrice: number;
  size: string;
  color: string;
  quantity: number;
  updatedAt?: unknown;
}

export interface Address {
  id: string;
  userId?: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderAddressSnapshot {
  label?: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  unitPrice: number;
  size: string;
  color: string;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  userId: string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: OrderAddressSnapshot;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionRef: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductFilterState {
  search: string;
  gender: 'all' | Gender;
  category: 'all' | CategoryName;
  size: 'all' | string;
  color: 'all' | string;
  minPrice: string;
  maxPrice: string;
  sortBy: 'featured' | 'newest' | 'price-asc' | 'price-desc';
}
