import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Lock,
  Smartphone,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { PICKUP_SLOTS } from '../data/menu';
import { calculateTotals, createOrder } from '../services/orders';
import type {
  CartItem,
  FulfillmentMethod,
  Order,
  PaymentMethod,
  User,
} from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  user: User | null;
  onClose: () => void;
  onOpenAuth: () => void;
  onOrderComplete: (order: Order) => void;
}

export function CheckoutModal({
  isOpen,
  items,
  user,
  onClose,
  onOpenAuth,
  onOrderComplete,
}: CheckoutModalProps) {
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>('pickup');
  const [pickupSlot, setPickupSlot] = useState(PICKUP_SLOTS[0]);
  const [customerName, setCustomerName] = useState(user?.name ?? '');
  const [customerEmail, setCustomerEmail] = useState(user?.email ?? '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone ?? '');
  const [deliveryAddress, setDeliveryAddress] = useState(
    user ? [user.address, user.city].filter(Boolean).join(', ') : ''
  );
  const [giftNote, setGiftNote] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [tip, setTip] = useState(2);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvc, setCardCvc] = useState('842');
  const [mpesaPhone, setMpesaPhone] = useState(user?.phone || '+254 712 345 678');
  const [error, setError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const totals = calculateTotals(items, fulfillment, appliedPromo, tip);

  const effectiveName = customerName || user?.name || '';
  const effectiveEmail = customerEmail || user?.email || '';
  const effectivePhone = customerPhone || user?.phone || '';
  const effectiveAddress =
    deliveryAddress || (user ? [user.address, user.city].filter(Boolean).join(', ') : '');

  const handleApplyPromo = () => {
    const check = calculateTotals(items, fulfillment, promoInput, tip);
    if (check.promoLabel) {
      setAppliedPromo(promoInput.trim().toUpperCase());
      setPromoFeedback(`Applied: ${check.promoLabel}`);
    } else {
      setAppliedPromo('');
      setPromoFeedback('Try WARM15 (15% off) or FIRSTBAKE ($5 off).');
    }
  };

  const handlePlaceOrder = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!effectiveName.trim() || !effectiveEmail.trim()) {
      setError('Enter your name and email so we can confirm your bakehouse order.');
      return;
    }
    if (fulfillment === 'delivery' && !effectiveAddress.trim()) {
      setError('Enter a delivery address for neighborhood courier drop-off.');
      return;
    }

    let paymentSummary = 'Apple Pay Express';
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12) {
        setError('Enter a valid card number to complete checkout.');
        return;
      }
      paymentSummary = `Card ending in ${digits.slice(-4)}`;
    } else if (paymentMethod === 'mpesa') {
      if (mpesaPhone.trim().length < 7) {
        setError('Enter your mobile money phone number.');
        return;
      }
      paymentSummary = `M-Pesa (${mpesaPhone.trim()})`;
    }

    const order = createOrder({
      userId: user?.id ?? null,
      customerName: effectiveName,
      customerEmail: effectiveEmail,
      customerPhone: effectivePhone,
      items,
      fulfillment,
      pickupSlot,
      deliveryAddress: effectiveAddress,
      giftNote,
      promoCode: appliedPromo || undefined,
      tip,
      paymentMethod,
      paymentSummary,
    });

    setCompletedOrder(order);
    onOrderComplete(order);
  };

  const handleCloseAll = () => {
    setCompletedOrder(null);
    setError(null);
    onClose();
  };

  return (
    <div
      className="backdrop backdrop-center"
      role="dialog"
      aria-modal="true"
      aria-label="Tamuvella Bakery Checkout"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseAll();
      }}
    >
      <div className="modal-panel modal-panel-wide">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <img
              src="/logo.svg"
              alt="Tamuvella Bakery"
              style={{ width: 38, height: 38, borderRadius: 9, border: '1px solid var(--line)' }}
            />
            <div>
              <h2 className="panel-title">
                {completedOrder ? 'Order Confirmed' : 'Bakehouse Checkout'}
              </h2>
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--cocoa)' }}>
                {completedOrder
                  ? `Receipt ${completedOrder.id} saved`
                  : 'Warm counter pickup or neighborhood delivery'}
              </p>
            </div>
          </div>
          <button type="button" className="icon-close" onClick={handleCloseAll} aria-label="Close checkout">
            <X size={18} />
          </button>
        </div>

        <div className="panel-body">
          {completedOrder ? (
            <div className="receipt-box">
              <div className="receipt-badge">
                <CheckCircle2 size={34} />
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.85rem',
                  color: 'var(--espresso)',
                  margin: '0 0 0.45rem',
                }}
              >
                Your pastry box is in the oven queue
              </h3>
              <p style={{ color: 'var(--cocoa)', margin: '0 0 1rem' }}>
                Thank you, <strong>{completedOrder.customerName}</strong>. Order{' '}
                <strong>{completedOrder.id}</strong> has been confirmed for{' '}
                {completedOrder.fulfillment === 'pickup'
                  ? `counter pickup (${completedOrder.pickupSlot})`
                  : `delivery to ${completedOrder.deliveryAddress}`}
                .
              </p>

              <div className="receipt-card">
                <div className="summary-line">
                  <span>Order number</span>
                  <strong>{completedOrder.id}</strong>
                </div>
                <div className="summary-line">
                  <span>Payment</span>
                  <span>{completedOrder.paymentSummary}</span>
                </div>
                {completedOrder.giftNote && (
                  <div className="summary-line">
                    <span>Box note</span>
                    <span>&ldquo;{completedOrder.giftNote}&rdquo;</span>
                  </div>
                )}
                <hr style={{ border: 'none', borderTop: '1px solid var(--line)', margin: '0.75rem 0' }} />
                {completedOrder.items.map((item) => (
                  <div key={item.productId} className="summary-line">
                    <span>
                      {item.quantity}× {item.name}
                    </span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                {completedOrder.discount > 0 && (
                  <div className="summary-line" style={{ color: 'var(--sage)' }}>
                    <span>Promo ({completedOrder.promoCode})</span>
                    <span>-${completedOrder.discount.toFixed(2)}</span>
                  </div>
                )}
                {completedOrder.deliveryFee > 0 && (
                  <div className="summary-line">
                    <span>Local courier delivery</span>
                    <span>${completedOrder.deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                {completedOrder.tip > 0 && (
                  <div className="summary-line">
                    <span>Bakers&apos; tip</span>
                    <span>${completedOrder.tip.toFixed(2)}</span>
                  </div>
                )}
                <div className="summary-total">
                  <span>Total paid</span>
                  <span>${completedOrder.total.toFixed(2)}</span>
                </div>
                {completedOrder.userId && (
                  <p style={{ margin: '0.75rem 0 0', fontSize: '0.84rem', color: 'var(--caramel)', fontWeight: 600 }}>
                    +{completedOrder.pointsEarned} Crumb Points credited to your Tamuvella account
                  </p>
                )}
              </div>

              <button type="button" className="btn btn-primary btn-lg" onClick={handleCloseAll}>
                Back to Tamuvella Bakery
              </button>
            </div>
          ) : (
            <form className="checkout-grid" onSubmit={handlePlaceOrder}>
              <div>
                {!user && (
                  <div
                    className="checkout-block"
                    style={{
                      background: '#fff8ec',
                      borderColor: 'rgba(217, 105, 3, 0.35)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <strong style={{ color: 'var(--espresso)', display: 'block' }}>
                        Have a Tamuvella account?
                      </strong>
                      <span style={{ fontSize: '0.85rem', color: 'var(--cocoa)' }}>
                        Sign in to prefill your details and earn +{totals.pointsEarned} Crumb Points.
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={onOpenAuth}
                    >
                      Sign in / Register
                    </button>
                  </div>
                )}

                {error && <div className="alert-error">{error}</div>}

                <div className="checkout-block">
                  <h3>1. Pickup or Delivery</h3>
                  <div className="choice-grid">
                    <button
                      type="button"
                      className={`choice-card ${fulfillment === 'pickup' ? 'is-selected' : ''}`}
                      onClick={() => setFulfillment('pickup')}
                    >
                      <Store size={18} color="var(--caramel)" />
                      <strong>Bakehouse Pickup</strong>
                      <span>Free · Express warm counter</span>
                    </button>

                    <button
                      type="button"
                      className={`choice-card ${fulfillment === 'delivery' ? 'is-selected' : ''}`}
                      onClick={() => setFulfillment('delivery')}
                    >
                      <Truck size={18} color="var(--caramel)" />
                      <strong>Local Courier Delivery</strong>
                      <span>{totals.subtotal >= 35 ? 'Free over $35' : '$4.50 · 35–45 mins'}</span>
                    </button>
                  </div>

                  {fulfillment === 'pickup' ? (
                    <div className="field">
                      <label htmlFor="pickup-slot">Preferred oven pull window</label>
                      <select
                        id="pickup-slot"
                        className="select"
                        value={pickupSlot}
                        onChange={(e) => setPickupSlot(e.target.value)}
                      >
                        {PICKUP_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="field">
                      <label htmlFor="delivery-address">Delivery address</label>
                      <input
                        id="delivery-address"
                        className="input"
                        required
                        placeholder="Street address, building, apartment"
                        value={effectiveAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                <div className="checkout-block">
                  <h3>2. Contact &amp; Box Label</h3>
                  <div className="form-grid">
                    <div className="form-row-2">
                      <div className="field">
                        <label htmlFor="co-name">Your name</label>
                        <input
                          id="co-name"
                          className="input"
                          required
                          placeholder="Name on the pastry box"
                          value={effectiveName}
                          onChange={(e) => setCustomerName(e.target.value)}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="co-phone">Phone for ready text</label>
                        <input
                          id="co-phone"
                          className="input"
                          type="tel"
                          placeholder="+1 (555) 234-8910"
                          value={effectivePhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="field">
                      <label htmlFor="co-email">Email for receipt</label>
                      <input
                        id="co-email"
                        className="input"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={effectiveEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="co-note">Handwritten box note (optional)</label>
                      <textarea
                        id="co-note"
                        className="textarea"
                        rows={2}
                        placeholder="e.g. Happy birthday! Slice the sourdough thick please."
                        value={giftNote}
                        onChange={(e) => setGiftNote(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="checkout-block">
                  <h3>3. Payment Method</h3>
                  <div className="choice-grid choice-grid-3">
                    <button
                      type="button"
                      className={`choice-card ${paymentMethod === 'card' ? 'is-selected' : ''}`}
                      onClick={() => setPaymentMethod('card')}
                    >
                      <CreditCard size={17} color="var(--caramel)" />
                      <strong>Card</strong>
                      <span>Visa / Mastercard</span>
                    </button>
                    <button
                      type="button"
                      className={`choice-card ${paymentMethod === 'mpesa' ? 'is-selected' : ''}`}
                      onClick={() => setPaymentMethod('mpesa')}
                    >
                      <Smartphone size={17} color="var(--caramel)" />
                      <strong>M-Pesa</strong>
                      <span>Instant mobile pay</span>
                    </button>
                    <button
                      type="button"
                      className={`choice-card ${paymentMethod === 'apple_pay' ? 'is-selected' : ''}`}
                      onClick={() => setPaymentMethod('apple_pay')}
                    >
                      <Lock size={17} color="var(--caramel)" />
                      <strong>Express Pay</strong>
                      <span>One-tap wallet</span>
                    </button>
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="form-grid">
                      <div className="field">
                        <label htmlFor="card-num">Card number (demo test card prefilled)</label>
                        <input
                          id="card-num"
                          className="input"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                        />
                      </div>
                      <div className="form-row-2">
                        <div className="field">
                          <label htmlFor="card-exp">Expiry</label>
                          <input
                            id="card-exp"
                            className="input"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                          />
                        </div>
                        <div className="field">
                          <label htmlFor="card-cvc">CVC</label>
                          <input
                            id="card-cvc"
                            className="input"
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'mpesa' && (
                    <div className="field">
                      <label htmlFor="mpesa-num">M-Pesa phone number</label>
                      <input
                        id="mpesa-num"
                        className="input"
                        value={mpesaPhone}
                        onChange={(e) => setMpesaPhone(e.target.value)}
                      />
                    </div>
                  )}

                  {paymentMethod === 'apple_pay' && (
                    <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--cocoa)' }}>
                      Confirm your order below to complete express wallet authorization.
                    </p>
                  )}
                </div>
              </div>

              <aside className="summary-box" aria-label="Order summary">
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.22rem',
                    color: 'var(--espresso)',
                    margin: '0 0 0.9rem',
                  }}
                >
                  Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
                </h3>

                <div style={{ marginBottom: '0.9rem' }}>
                  {items.map(({ product, quantity }) => (
                    <div key={product.id} className="summary-line">
                      <span>
                        {quantity}× {product.name}
                      </span>
                      <span>${(product.price * quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="promo-row">
                  <input
                    type="text"
                    className="input"
                    placeholder="Promo code (WARM15)"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    aria-label="Promo code"
                  />
                  <button type="button" className="btn btn-outline btn-sm" onClick={handleApplyPromo}>
                    Apply
                  </button>
                </div>
                {promoFeedback && (
                  <p style={{ margin: '-0.35rem 0 0.85rem', fontSize: '0.8rem', color: appliedPromo ? 'var(--sage)' : 'var(--cocoa)' }}>
                    {promoFeedback}
                  </p>
                )}

                <div style={{ marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--espresso)' }}>
                    Add a morning tip for the bakers
                  </span>
                  <div className="tip-row">
                    {[0, 2, 4, 6].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        className={`tip-btn ${tip === amt ? 'is-selected' : ''}`}
                        onClick={() => setTip(amt)}
                      >
                        {amt === 0 ? 'None' : `$${amt}`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="summary-line">
                  <span>Subtotal</span>
                  <span>${totals.subtotal.toFixed(2)}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="summary-line" style={{ color: 'var(--sage)' }}>
                    <span>Discount ({appliedPromo})</span>
                    <span>-${totals.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="summary-line">
                  <span>{fulfillment === 'pickup' ? 'Counter pickup' : 'Local delivery'}</span>
                  <span>{totals.deliveryFee === 0 ? 'Free' : `$${totals.deliveryFee.toFixed(2)}`}</span>
                </div>
                <div className="summary-line">
                  <span>Bakers&apos; tip</span>
                  <span>${tip.toFixed(2)}</span>
                </div>

                <div className="summary-total">
                  <span>Total</span>
                  <span>${totals.total.toFixed(2)}</span>
                </div>

                <button
                  type="submit"
                  className="btn btn-caramel btn-lg btn-full"
                  style={{ marginTop: '1.1rem' }}
                >
                  Place order · ${totals.total.toFixed(2)}
                </button>

                <p style={{ margin: '0.7rem 0 0', fontSize: '0.78rem', color: 'var(--cocoa)', textAlign: 'center' }}>
                  Sandbox demo checkout — no real card is charged.
                </p>
              </aside>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
