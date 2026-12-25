import { useState, type FormEvent } from 'react';
import { Award, LogOut, Package, RotateCcw, X } from 'lucide-react';
import { updateUserProfile } from '../services/auth';
import type { Order, User } from '../types';

interface AccountModalProps {
  isOpen: boolean;
  user: User | null;
  orders: Order[];
  onClose: () => void;
  onUserUpdated: (user: User) => void;
  onReorder: (order: Order) => void;
  onSignOut: () => void;
}

export function AccountModal({
  isOpen,
  user,
  orders,
  onClose,
  onUserUpdated,
  onReorder,
  onSignOut,
}: AccountModalProps) {
  const [tab, setTab] = useState<'orders' | 'profile'>('orders');
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isOpen || !user) return null;

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const updated = updateUserProfile(user.id, { name, phone, address, city });
    if (updated) {
      onUserUpdated(updated);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    }
  };

  return (
    <div
      className="backdrop backdrop-center"
      role="dialog"
      aria-modal="true"
      aria-label="Your Tamuvella Bakery account"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-panel-wide" style={{ width: 'min(680px, 100%)' }}>
        <div className="panel-header">
          <div>
            <h2 className="panel-title">{user.name}</h2>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--cocoa)' }}>
              {user.email}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={onSignOut}>
              <LogOut size={15} />
              Sign out
            </button>
            <button type="button" className="icon-close" onClick={onClose} aria-label="Close account modal">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="panel-body">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              padding: '1rem 1.2rem',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #fbe8ce, #f3dbb2)',
              border: '1px solid var(--line-strong)',
              marginBottom: '1.35rem',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Award size={26} color="var(--caramel)" />
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--cocoa)' }}>
                  Crumb Rewards balance
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.5rem',
                    fontWeight: 700,
                    color: 'var(--espresso)',
                    lineHeight: 1.1,
                  }}
                >
                  {user.crumbPoints} Crumb Points
                </div>
              </div>
            </div>
            <span style={{ fontSize: '0.84rem', color: 'var(--espresso)' }}>
              {user.crumbPoints >= 100
                ? 'Eligible for a complimentary Signature Croissant on your next visit'
                : `${100 - user.crumbPoints} pts until your next free croissant`}
            </span>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${tab === 'orders' ? 'is-active' : ''}`}
              onClick={() => setTab('orders')}
            >
              Order History ({orders.length})
            </button>
            <button
              type="button"
              className={`auth-tab ${tab === 'profile' ? 'is-active' : ''}`}
              onClick={() => {
                setName(user.name);
                setPhone(user.phone);
                setAddress(user.address);
                setCity(user.city);
                setTab('profile');
              }}
            >
              Saved Address &amp; Profile
            </button>
          </div>

          {tab === 'orders' ? (
            orders.length === 0 ? (
              <div className="empty-state">
                <Package size={32} color="var(--cocoa)" style={{ marginBottom: '0.6rem' }} />
                <h3>No orders yet</h3>
                <p>Your bakery receipts and pickup schedules will appear here after checkout.</p>
              </div>
            ) : (
              <div>
                {orders.map((order) => (
                  <article key={order.id} className="order-card">
                    <div className="order-card-head">
                      <div>
                        <strong style={{ fontFamily: 'var(--font-display)', color: 'var(--espresso)', fontSize: '1.05rem' }}>
                          Order {order.id}
                        </strong>
                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--cocoa)' }}>
                          {new Date(order.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}{' '}
                          · {order.fulfillment === 'pickup' ? `Pickup (${order.pickupSlot})` : `Delivery to ${order.deliveryAddress}`}
                        </span>
                      </div>
                      <span className="order-status-pill">{order.status}</span>
                    </div>

                    <div style={{ fontSize: '0.88rem', color: 'var(--espresso-dark)', marginBottom: '0.55rem' }}>
                      {order.items.map((it) => `${it.quantity}× ${it.name}`).join(', ')}
                    </div>

                    {order.allergyAlerts && order.allergyAlerts.length > 0 && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--danger)', marginBottom: '0.45rem' }}>
                        <strong>Allergy alerts:</strong> {order.allergyAlerts.join(', ')}
                      </div>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        paddingTop: '0.65rem',
                        borderTop: '1px solid var(--line)',
                      }}
                    >
                      <span style={{ fontWeight: 700, color: 'var(--espresso)' }}>
                        Total ${order.total.toFixed(2)}{' '}
                        <span style={{ fontWeight: 400, fontSize: '0.82rem', color: 'var(--cocoa)' }}>
                          (+{order.pointsEarned} pts)
                        </span>
                      </span>

                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        onClick={() => onReorder(order)}
                      >
                        <RotateCcw size={14} />
                        Add items to box
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : (
            <form className="form-grid" onSubmit={handleSaveProfile}>
              {savedNotice && <div className="alert-success">Profile changes saved.</div>}
              <div className="field">
                <label htmlFor="prof-name">Full name</label>
                <input
                  id="prof-name"
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-row-2">
                <div className="field">
                  <label htmlFor="prof-phone">Phone number</label>
                  <input
                    id="prof-phone"
                    className="input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="prof-city">Neighborhood / City</label>
                  <input
                    id="prof-city"
                    className="input"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="prof-address">Default delivery address</label>
                <input
                  id="prof-address"
                  className="input"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Save changes
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
