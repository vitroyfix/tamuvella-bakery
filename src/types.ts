export type CategoryId =
  | 'all'
  | 'cakes'
  | 'cupcakes'
  | 'cookies'
  | 'drinks'
  | 'kitchen'
  | 'savory'
  | 'donuts'
  | 'pastries'
  | 'breads';

export type AllergenId = 'Wheat' | 'Dairy' | 'Eggs' | 'Tree nuts' | 'Peanuts' | 'Soy';

export interface Product {
  id: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  price: number;
  unit: string;
  description: string;
  tastingNotes: string;
  bakeTime: string;
  image: string;
  featured?: boolean;
  badge?: string;
  allergens: AllergenId[];
  dietaryTags?: string[];
  availableCount: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  passwordHash: string;
  crumbPoints: number;
  createdAt: string;
  favoriteIds: string[];
}

export type FulfillmentMethod = 'pickup' | 'delivery';
export type PaymentMethod = 'card' | 'mpesa' | 'apple_pay';

export interface OrderItem {
  productId: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: OrderItem[];
  fulfillment: FulfillmentMethod;
  pickupSlot?: string;
  deliveryAddress?: string;
  giftNote?: string;
  allergyAlerts?: string[];
  kitchenChecklist?: string[];
  promoCode?: string;
  discount: number;
  deliveryFee: number;
  tip: number;
  subtotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentSummary: string;
  pointsEarned: number;
  status: 'Confirmed — Preparing your order' | 'Ready for pickup' | 'Completed';
  createdAt: string;
}

export interface OvenBatch {
  time: string;
  batch: string;
  note: string;
  warmNow?: boolean;
}
