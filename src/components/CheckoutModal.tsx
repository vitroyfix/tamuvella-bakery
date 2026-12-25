import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Store,
  Truck,
  X,
} from 'lucide-react';
import {
  CHECKOUT_ALLERGY_OPTIONS,
  KITCHEN_PREP_CHECKLIST,
  PICKUP_SLOTS,
} from '../data/menu';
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
  const [allergyAlerts, setAllergyAlerts] = useState<string[]>([]);
  const [kitchenChecklist, setKitchenChecklist] = useState<string[]>([
    'Include paper napkins & wooden cutlery',
  ]);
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

  const boxAllergens = Array.from(
    new Set(items.flatMap((entry) => entry.product.allergens))
  );

  const toggleItem = (
    list: string[],
    setter: (next: string[]) => void,
    value: string
  ) => {
    setter(
      list.includes(value) ? list.filter((x) => x !== value) : [...list, value]
    );
  };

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
      setError('Enter your name and email so we can confirm your order.');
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
      allergyAlerts,
      kitchenChecklist,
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
      className="backdrop backdrop-center checkout-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Tamuvella Bakery Checkout"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseAll();
      }}
    >
      <div className="modal-panel modal-panel-wide checkout-modal-panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
            <img
              src="/logo.svg"
              alt="Tamuvella Bakery"
              style={{
                width: 36,
                height: 36,
                borderRadius: 9,
                border: '1px solid var(--line)',
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0 }}>
              <h2 className="panel-title">
                {completedOrder ? 'Order Confirmed' : 'Bakery & Kitchen Checkout'}
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.8rem',
                  color: 'var(--cocoa)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {completedOrder
                  ? `Receipt ${completedOrder.id} saved`
                  : 'Pickup, delivery, allergens & kitchen checklist'}
              </p>
            </div>
          </div>
          <button type="button" className="icon-close" onClick={handleCloseAll} aria-label="Close checkout">
            <X size={18} />
          </button>
        </div>

        <div className="panel-body checkout-panel-body">
          {completedOrder ? (
            <div className="receipt-box">
              <div className="receipt-badge">
                <CheckCircle2 size={34} />
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.65rem',
                  color: 'var(--espresso)',
                  margin: '0 0 0.45rem',
                }}
              >
                Your order is being prepared
              </h3>
              <p style={{ color: 'var(--cocoa)', margin: '0 0 1rem', fontSize: '0.94rem' }}>
                Thank you, <strong>{completedOrder.customerName}</strong>. Order{' '}
                <strong>{completedOrder.id}</strong> is confirmed for{' '}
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
                {completedOrder.allergyAlerts && completedOrder.allergyAlerts.length > 0 && (
                  <div className="receipt-alert-box">
                    <strong>Allergy alerts sent to kitchen:</strong>{' '}
                    {completedOrder.allergyAlerts.join(' · ')}
                  </div>
                )}
                {completedOrder.kitchenChecklist && completedOrder.kitchenChecklist.length > 0 && (
                  <div className="receipt-prep-box">
                    <strong>Kitchen prep checklist:</strong>{' '}
                    {completedOrder.kitchenChecklist.join(' · ')}
                  </div>
                )}
                {completedOrder.giftNote && (
                  <div className="summary-line">
                    <span>Notes</span>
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
                    <span>Kitchen &amp; bakers&apos; tip</span>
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

              <button type="button" className="btn btn-primary btn-lg btn-full" onClick={handleCloseAll}>
                Back to Tamuvella Bakery
              </button>
            </div>
          ) : (
            <form id="tamuvella-checkout-form" className="checkout-grid" onSubmit={handlePlaceOrder}>
              <div className="checkout-main-col">
                {!user && (
                  <div
                    className="checkout-block"
                    style={{
                      background: '#fff8ec',
                      borderColor: 'rgba(217, 105, 3, 0.35)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ color: 'var(--espresso)', display: 'block', fontSize: '0.92rem' }}>
                        Have a Tamuvella account?
                      </strong>
                      <span style={{ fontSize: '0.82rem', color: 'var(--cocoa)' }}>
                        Sign in to prefill details &amp; earn +{totals.pointsEarned} Crumb Points.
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
                      <strong>Counter Pickup</strong>
                      <span>Free · Express window</span>
                    </button>

                    <button
                      type="button"
                      className={`choice-card ${fulfillment === 'delivery' ? 'is-selected' : ''}`}
                      onClick={() => setFulfillment('delivery')}
                    >
                      <Truck size={18} color="var(--caramel)" />
                      <strong>Local Delivery</strong>
                      <span>{totals.subtotal >= 35 ? 'Free over $35' : '$4.50 · 35–45 mins'}</span>
                    </button>
                  </div>

                  {fulfillment === 'pickup' ? (
                    <div className="field">
                      <label htmlFor="pickup-slot">Preferred pickup window</label>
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
                  <h3>2. Allergens &amp; Kitchen Checklist</h3>

                  <div className={`allergen-summary-banner ${boxAllergens.length === 0 ? 'is-safe' : ''}`}>
                    {boxAllergens.length === 0 ? (
                      <>
                        <ShieldCheck size={16} />
                        <span>All items in your order are free of the top-6 allergens.</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle size={16} />
                        <span>
                          <strong>Items in your box contain:</strong> {boxAllergens.join(', ')}
                        </span>
                      </>
                    )}
                  </div>

                  <p className="checklist-subhead">Flag any allergies for our kitchen:</p>
                  <div className="checklist-grid">
                    {CHECKOUT_ALLERGY_OPTIONS.map((option) => {
                      const checked = allergyAlerts.includes(option);
                      return (
                        <label
                          key={option}
                          className={`checklist-pill ${checked ? 'is-checked is-allergy' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleItem(allergyAlerts, setAllergyAlerts, option)}
                          />
                          <span>{option}</span>
                        </label>
                      );
                    })}
                  </div>

                  <p className="checklist-subhead" style={{ marginTop: '0.95rem' }}>
                    <ClipboardCheck
                      size={14}
                      style={{ display: 'inline', verticalAlign: '-2px', marginRight: '0.3rem' }}
                    />
                    Kitchen &amp; packing requests:
                  </p>
                  <div className="checklist-grid">
                    {KITCHEN_PREP_CHECKLIST.map((option) => {
                      const checked = kitchenChecklist.includes(option);
                      return (
                        <label
                          key={option}
                          className={`checklist-pill ${checked ? 'is-checked' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleItem(kitchenChecklist, setKitchenChecklist, option)
                            }
                          />
                          <span>{option}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="checkout-block">
                  <h3>3. Contact &amp; Box Label</h3>
                  <div className="form-grid">
                    <div className="form-row-2">
                      <div className="field">
                        <label htmlFor="co-name">Your name</label>
                        <input
                          id="co-name"
                          className="input"
                          required
                          placeholder="Name on the order"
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
                      <label htmlFor="co-note">Extra allergy or cake-writing note (optional)</label>
                      <textarea
                        id="co-note"
                        className="textarea"
                        rows={2}
                        placeholder="e.g. Write 'Happy Birthday Sam' on cake, keep juices extra cold."
                        value={giftNote}
                        onChange={(e) => setGiftNote(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="checkout-block">
                  <h3>4. Payment Method</h3>
                  <div className="choice-grid choice-grid-3 payment-choice-grid">
                    <button
                      type="button"
                      className={`choice-card ${paymentMethod === 'card' ? 'is-selected' : ''}`}
                      onClick={() => setPaymentMethod('card')}
                    >
                      <CreditCard size={17} color="var(--caramel)" />
                      <strong>Card</strong>
                      <span>Visa / Master</span>
                    </button>
                    <button
                      type="button"
                      className={`choice-card ${paymentMethod === 'mpesa' ? 'is-selected' : ''}`}
                      onClick={() => setPaymentMethod('mpesa')}
                    >
                      <Smartphone size={17} color="var(--caramel)" />
                      <strong>M-Pesa</strong>
                      <span>Mobile pay</span>
                    </button>
                    <button
                      type="button"
                      className={`choice-card ${paymentMethod === 'apple_pay' ? 'is-selected' : ''}`}
                      onClick={() => setPaymentMethod('apple_pay')}
                    >
                      <Lock size={17} color="var(--caramel)" />
                      <strong>Express</strong>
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
                      <div className="form-row-2 card-meta-row">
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
                    fontSize: '1.18rem',
                    color: 'var(--espresso)',
                    margin: '0 0 0.8rem',
                  }}
                >
                  Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
                </h3>

                <div style={{ marginBottom: '0.85rem' }}>
                  {items.map(({ product, quantity }) => (
                    <div key={product.id} className="summary-line">
                      <span>
                        {quantity}× {product.name}
                      </span>
                      <span style={{ whiteSpace: 'nowrap' }}>
                        ${(product.price * quantity).toFixed(2)}
                      </span>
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
                  <p style={{ margin: '-0.35rem 0 0.8rem', fontSize: '0.8rem', color: appliedPromo ? 'var(--sage)' : 'var(--cocoa)' }}>
                    {promoFeedback}
                  </p>
                )}

                <div style={{ marginBottom: '0.95rem' }}>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--espresso)' }}>
                    Add a tip for the bakers &amp; kitchen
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
                  <span>Kitchen tip</span>
                  <span>${tip.toFixed(2)}</span>
                </div>

                <div className="summary-total">
                  <span>Total</span>
                  <span>${totals.total.toFixed(2)}</span>
                </div>

                <button
                  type="submit"
                  className="btn btn-caramel btn-lg btn-full checkout-desktop-submit"
                  style={{ marginTop: '1rem' }}
                >
                  Place order · ${totals.total.toFixed(2)}
                </button>

                <p style={{ margin: '0.65rem 0 0', fontSize: '0.78rem', color: 'var(--cocoa)', textAlign: 'center' }}>
                  Sandbox demo checkout — no real card is charged.
                </p>
              </aside>
            </form>
          )}
        </div>

        {!completedOrder && (
          <div className="checkout-mobile-sticky-footer">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem', fontSize: '0.86rem' }}>
              <span style={{ color: 'var(--cocoa)' }}>
                {items.reduce((s, i) => s + i.quantity, 0)} items ·{' '}
                {fulfillment === 'pickup' ? 'Counter pickup' : 'Local delivery'}
              </span>
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--espresso)' }}>
                ${totals.total.toFixed(2)}
              </strong>
            </div>
            <button
              type="submit"
              form="tamuvella-checkout-form"
              className="btn btn-caramel btn-full"
              style={{ padding: '0.82rem 1rem', borderRadius: '12px' }}
            >
              Place order · ${totals.total.toFixed(2)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
