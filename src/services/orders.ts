import type { CartItem, FulfillmentMethod, Order, PaymentMethod } from '../types';
import { PROMO_CODES } from '../data/menu';
import { addUserPoints } from './auth';

const ORDERS_KEY = 'tamuvella_orders_v1';

function readOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? (JSON.parse(raw) as Order[]) : [];
  } catch {
    return [];
  }
}

function writeOrders(orders: Order[]): void {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export function ensureDemoOrders(): void {
  const existing = readOrders();
  if (existing.some((o) => o.id === 'TMV-2041')) return;

  const sampleOrder: Order = {
    id: 'TMV-2041',
    userId: 'usr-demo-amara',
    customerName: 'Amara Okafor',
    customerEmail: 'amara@tamuvella.com',
    customerPhone: '+1 (555) 234-8910',
    items: [
      {
        productId: 'assorted-cupcakes-box',
        name: 'Assorted Buttercream Cupcakes',
        unit: 'Box of 6 cupcakes',
        price: 19.5,
        quantity: 1,
        image: '/images/cupcakes-box.jpg',
      },
      {
        productId: 'brown-butter-chunk-cookies',
        name: 'Brown-Butter Chocolate Chunk Cookies',
        unit: 'Warm bag of 4 cookies',
        price: 11.0,
        quantity: 1,
        image: '/images/bakery-cookies.jpg',
      },
      {
        productId: 'house-honey-berry-yogurt',
        name: 'Creamy Honey & Berry Bakery Yogurt',
        unit: '350ml glass jar',
        price: 6.5,
        quantity: 1,
        image: '/images/yogurt-kitchen.jpg',
      },
    ],
    fulfillment: 'pickup',
    pickupSlot: 'Today, 8:00 AM – 8:30 AM (Morning batch)',
    discount: 0,
    deliveryFee: 0,
    tip: 2.0,
    subtotal: 37.0,
    total: 39.0,
    paymentMethod: 'card',
    paymentSummary: 'Visa ending in 4242',
    pointsEarned: 37,
    status: 'Completed',
    createdAt: '2026-12-21T07:42:00.000Z',
  };

  writeOrders([sampleOrder, ...existing]);
}

export function getOrdersForUser(userId: string): Order[] {
  ensureDemoOrders();
  return readOrders().filter((o) => o.userId === userId);
}

export function calculateTotals(
  items: CartItem[],
  fulfillment: FulfillmentMethod,
  promoCodeInput: string,
  tip: number
): {
  subtotal: number;
  discount: number;
  promoLabel: string | null;
  deliveryFee: number;
  total: number;
  pointsEarned: number;
} {
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const code = promoCodeInput.trim().toUpperCase();
  const promo = PROMO_CODES[code];

  let discount = 0;
  if (promo && subtotal > 0) {
    discount =
      promo.type === 'percent'
        ? Number(((subtotal * promo.value) / 100).toFixed(2))
        : Math.min(promo.value, subtotal);
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const deliveryFee =
    fulfillment === 'delivery' && subtotal > 0 ? (afterDiscount >= 35 ? 0 : 4.5) : 0;
  const total = Number((afterDiscount + deliveryFee + tip).toFixed(2));
  const pointsEarned = Math.max(0, Math.round(afterDiscount));

  return {
    subtotal: Number(subtotal.toFixed(2)),
    discount: Number(discount.toFixed(2)),
    promoLabel: promo ? promo.label : null,
    deliveryFee,
    total,
    pointsEarned,
  };
}

export function createOrder(input: {
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: CartItem[];
  fulfillment: FulfillmentMethod;
  pickupSlot?: string;
  deliveryAddress?: string;
  giftNote?: string;
  allergyAlerts?: string[];
  kitchenChecklist?: string[];
  promoCode?: string;
  tip: number;
  paymentMethod: PaymentMethod;
  paymentSummary: string;
}): Order {
  const { subtotal, discount, deliveryFee, total, pointsEarned } = calculateTotals(
    input.items,
    input.fulfillment,
    input.promoCode ?? '',
    input.tip
  );

  const randomCode = Math.floor(1000 + Math.random() * 9000);
  const order: Order = {
    id: `TMV-${randomCode}`,
    userId: input.userId,
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail.trim(),
    customerPhone: input.customerPhone.trim(),
    items: input.items.map((entry) => ({
      productId: entry.product.id,
      name: entry.product.name,
      unit: entry.product.unit,
      price: entry.product.price,
      quantity: entry.quantity,
      image: entry.product.image,
    })),
    fulfillment: input.fulfillment,
    pickupSlot: input.fulfillment === 'pickup' ? input.pickupSlot : undefined,
    deliveryAddress:
      input.fulfillment === 'delivery' ? input.deliveryAddress?.trim() : undefined,
    giftNote: input.giftNote?.trim() || undefined,
    allergyAlerts: input.allergyAlerts?.length ? input.allergyAlerts : undefined,
    kitchenChecklist: input.kitchenChecklist?.length ? input.kitchenChecklist : undefined,
    promoCode: input.promoCode?.trim().toUpperCase() || undefined,
    discount,
    deliveryFee,
    tip: input.tip,
    subtotal,
    total,
    paymentMethod: input.paymentMethod,
    paymentSummary: input.paymentSummary,
    pointsEarned,
    status: 'Confirmed — Preparing your order',
    createdAt: new Date().toISOString(),
  };

  const orders = readOrders();
  writeOrders([order, ...orders]);

  if (input.userId && pointsEarned > 0) {
    addUserPoints(input.userId, pointsEarned);
  }

  return order;
}
