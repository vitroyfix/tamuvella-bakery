import { ShoppingBag, User as UserIcon } from 'lucide-react';
import type { User } from '../types';

interface HeaderProps {
  user: User | null;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenAccount: () => void;
}

export function Header({
  user,
  cartCount,
  onOpenCart,
  onOpenAuth,
  onOpenAccount,
}: HeaderProps) {
  const firstName = user?.name.split(' ')[0] ?? '';
  const initial = firstName.charAt(0).toUpperCase() || 'T';

  return (
    <>
      <div className="oven-banner desktop-only-block">
        <div className="container oven-banner-inner">
          <div className="oven-status">
            <span className="oven-dot" aria-hidden="true" />
            <span>Fresh today — Cakes, cupcakes, cookies, cold-pressed juices, savory pies &amp; kitchen yogurt</span>
          </div>
          <div className="oven-banner-promo">
            Use code <strong>WARM15</strong> for 15% off your order
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <a href="#top" className="brand-link" aria-label="Tamuvella Bakery home">
            <img src="/logo.svg" alt="Tamuvella Bakery logo" className="brand-mark" />
            <span className="brand-wording">
              <span className="brand-name">Tamuvella</span>
              <span className="brand-sub">Bakery &amp; Fresh Kitchen</span>
            </span>
          </a>

          <nav className="main-nav" aria-label="Primary">
            <a href="#menu">Daily Menu</a>
            <a href="#schedule">Oven Schedule</a>
            <a href="#craft">Our Craft</a>
            <a href="#visit">Visit &amp; Rewards</a>
          </nav>

          <div className="header-actions">
            {user ? (
              <button
                type="button"
                className="account-chip"
                onClick={onOpenAccount}
                aria-label="Open your Tamuvella account"
              >
                <span className="account-avatar" aria-hidden="true">
                  {initial}
                </span>
                <span>{firstName}</span>
                <span className="account-pts-label" style={{ color: 'var(--caramel)', fontSize: '0.8rem' }}>
                  {user.crumbPoints} pts
                </span>
              </button>
            ) : (
              <button type="button" className="btn btn-outline btn-sm" onClick={onOpenAuth}>
                <UserIcon size={16} />
                Sign in
              </button>
            )}

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onOpenCart}
              aria-label={`Open pastry box with ${cartCount} items`}
            >
              <ShoppingBag size={16} />
              <span className="cart-text-label">Pastry Box</span>
              {cartCount > 0 && <span className="cart-count-pill">{cartCount}</span>}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
