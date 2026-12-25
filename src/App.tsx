import { useEffect, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { PRODUCTS } from './data/menu';
import {
  ensureDemoAccount,
  getCurrentUser,
  signOut as authSignOut,
  toggleUserFavorite,
} from './services/auth';
import { ensureDemoOrders, getOrdersForUser } from './services/orders';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MenuSection } from './components/MenuSection';
import { StorySection } from './components/StorySection';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { AccountModal } from './components/AccountModal';
import { CheckoutModal } from './components/CheckoutModal';
import type { CartItem, CategoryId, Order, Product, User } from './types';

const CART_KEY = 'tamuvella_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { id: string; quantity: number }[];
    return parsed
      .map((entry) => {
        const product = PRODUCTS.find((p) => p.id === entry.id);
        return product ? { product, quantity: entry.quantity } : null;
      })
      .filter((x): x is CartItem => x !== null && x.quantity > 0);
  } catch {
    return [];
  }
}

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    void ensureDemoAccount().then(() => {
      ensureDemoOrders();
      const current = getCurrentUser();
      setUser(current);
      if (current) {
        setOrders(getOrdersForUser(current.id));
      }
    });
  }, []);

  useEffect(() => {
    const serialized = cart.map((item) => ({
      id: item.product.id,
      quantity: item.quantity,
    }));
    localStorage.setItem(CART_KEY, JSON.stringify(serialized));
  }, [cart]);

  const showToast = (message: string) => {
    setToast(message);
    window.clearTimeout((window as unknown as { __tmvToast?: number }).__tmvToast);
    (window as unknown as { __tmvToast?: number }).__tmvToast = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(`Added ${product.name} to your pastry box`);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleOrderCupcakesShortcut = () => {
    const box = PRODUCTS.find((p) => p.id === 'assorted-cupcakes-box');
    if (box) {
      addToCart(box);
      setCartOpen(true);
    }
  };

  const handleToggleFavorite = (productId: string) => {
    if (!user) {
      setAuthOpen(true);
      showToast('Sign in to save your favorite Tamuvella bakes');
      return;
    }
    const updated = toggleUserFavorite(user.id, productId);
    if (updated) {
      setUser(updated);
    }
  };

  const handleAuthenticated = (loggedInUser: User, message: string) => {
    setUser(loggedInUser);
    setOrders(getOrdersForUser(loggedInUser.id));
    setAuthOpen(false);
    showToast(message);
  };

  const handleSignOut = () => {
    authSignOut();
    setUser(null);
    setOrders([]);
    setAccountOpen(false);
    showToast('Signed out of Tamuvella Bakery');
  };

  const handleOrderComplete = (order: Order) => {
    setCart([]);
    if (user) {
      const refreshed = getCurrentUser();
      if (refreshed) {
        setUser(refreshed);
        setOrders(getOrdersForUser(refreshed.id));
      }
    }
    showToast(`Order ${order.id} confirmed — fresh out of the oven soon`);
  };

  const handleReorder = (order: Order) => {
    setCart((prev) => {
      const next = [...prev];
      for (const orderItem of order.items) {
        const product = PRODUCTS.find((p) => p.id === orderItem.productId);
        if (!product) continue;
        const existing = next.find((c) => c.product.id === product.id);
        if (existing) {
          existing.quantity += orderItem.quantity;
        } else {
          next.push({ product, quantity: orderItem.quantity });
        }
      }
      return next;
    });
    setAccountOpen(false);
    setCartOpen(true);
    showToast(`Added items from ${order.id} into your pastry box`);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <>
      <Header
        user={user}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
      />

      <main className={cartCount > 0 ? 'has-mobile-cart-bar' : undefined}>
        <Hero
          onOrderCake={handleOrderCupcakesShortcut}
          onOpenAuth={() => setAuthOpen(true)}
          isSignedIn={Boolean(user)}
        />

        <MenuSection
          products={PRODUCTS}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          cart={cart}
          favoriteIds={user?.favoriteIds ?? []}
          onCategoryChange={setActiveCategory}
          onSearchChange={setSearchQuery}
          onAdd={addToCart}
          onUpdateQty={updateCartQty}
          onToggleFavorite={handleToggleFavorite}
        />

        <StorySection
          user={user}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenAccount={() => setAccountOpen(true)}
        />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <img src="/logo.svg" alt="Tamuvella Bakery logo" />
            <div>
              <strong
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.15rem',
                  color: 'var(--espresso)',
                  display: 'block',
                }}
              >
                Tamuvella Bakery &amp; Kitchen
              </strong>
              <span className="footer-meta">
                Cakes, cupcakes, cookies, breads, pastries &amp; fresh homemade yogurt
              </span>
            </div>
          </div>

          <div className="footer-meta">
            © {new Date().getFullYear()} Tamuvella Bakery · Baked fresh daily from 6:30 AM
          </div>
        </div>
      </footer>

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      <AccountModal
        isOpen={accountOpen}
        user={user}
        orders={orders}
        onClose={() => setAccountOpen(false)}
        onUserUpdated={setUser}
        onReorder={handleReorder}
        onSignOut={handleSignOut}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        items={cart}
        user={user}
        onClose={() => setCheckoutOpen(false)}
        onOpenAuth={() => setAuthOpen(true)}
        onOrderComplete={handleOrderComplete}
      />

      {cartCount > 0 && !cartOpen && !checkoutOpen && (
        <div className="mobile-cart-bar">
          <button
            type="button"
            className="btn btn-caramel btn-full mobile-cart-bar-btn"
            onClick={() => setCartOpen(true)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShoppingBag size={17} />
              View order ({cartCount} {cartCount === 1 ? 'item' : 'items'})
            </span>
            <strong>${cartSubtotal.toFixed(2)}</strong>
          </button>
        </div>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={16} color="#f8b366" />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}

export default App;
