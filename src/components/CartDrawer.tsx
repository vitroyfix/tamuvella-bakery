import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import type { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onProceedToCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const freeDeliveryThreshold = 35;
  const remaining = Math.max(0, freeDeliveryThreshold - subtotal);
  const progress = Math.min(100, (subtotal / freeDeliveryThreshold) * 100);

  return (
    <div
      className="backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Your pastry box"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer">
        <div className="panel-header">
          <h2 className="panel-title">Your Pastry Box</h2>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close pastry box">
            <X size={18} />
          </button>
        </div>

        <div className="panel-body">
          {items.length === 0 ? (
            <div className="empty-state">
              <img src="/logo.svg" alt="Tamuvella Bakery" />
              <h3>Your pastry box is empty</h3>
              <p>
                Fill it with warm butter croissants, wild-fermented sourdough, or our curated
                Morning Box.
              </p>
              <button type="button" className="btn btn-caramel" onClick={onClose}>
                Explore today&apos;s bakes
              </button>
            </div>
          ) : (
            <>
              <div className="delivery-meter">
                {remaining > 0 ? (
                  <span>
                    Add <strong>${remaining.toFixed(2)}</strong> more for free neighborhood delivery
                  </span>
                ) : (
                  <span>
                    <strong>Unlocked:</strong> Free local delivery on this pastry box
                  </span>
                )}
                <div className="meter-bar" aria-hidden="true">
                  <div className="meter-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div className="cart-list">
                {items.map(({ product, quantity }) => (
                  <div key={product.id} className="cart-row">
                    <img src={product.image} alt={product.name} />
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <h3 className="cart-row-title">{product.name}</h3>
                        <strong style={{ color: 'var(--espresso)', fontSize: '0.95rem' }}>
                          ${(product.price * quantity).toFixed(2)}
                        </strong>
                      </div>
                      <div className="cart-row-meta">
                        ${product.price.toFixed(2)} each · {product.unit}
                      </div>

                      <div className="cart-row-actions">
                        <div className="qty-stepper">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, -1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                          >
                            <Minus size={13} />
                          </button>
                          <span>{quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        <button
                          type="button"
                          className="remove-link"
                          onClick={() => onRemove(product.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="panel-footer">
            <div className="summary-line">
              <span>Pastry box subtotal</span>
              <strong>${subtotal.toFixed(2)}</strong>
            </div>
            <p style={{ margin: '0 0 1rem', fontSize: '0.82rem', color: 'var(--cocoa)' }}>
              Pickup slot, delivery address, and promo codes (like <strong>WARM15</strong>) are
              applied at checkout.
            </p>
            <button
              type="button"
              className="btn btn-caramel btn-lg btn-full"
              onClick={onProceedToCheckout}
            >
              <ShoppingBag size={18} />
              Continue to checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
