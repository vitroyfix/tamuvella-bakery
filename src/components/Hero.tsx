import { Flame } from 'lucide-react';

interface HeroProps {
  onOrderCake: () => void;
  onOpenAuth: () => void;
  isSignedIn: boolean;
}

export function Hero({ onOrderCake, onOpenAuth, isSignedIn }: HeroProps) {
  return (
    <section id="top" className="hero-section">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-emblem-row desktop-only-flex">
            <img
              src="/logo.svg"
              alt="Tamuvella Bakery crest"
              className="hero-logo-stamp"
            />
            <div className="hero-est">
              <strong>Tamuvella Bakery &amp; Kitchen</strong>
              Cakes, cupcakes, cookies, breads, pastries &amp; fresh house yogurt daily.
            </div>
          </div>

          <h1 className="hero-title">
            Cakes, cupcakes, warm cookies &amp; homemade kitchen favorites — fresh every day.
          </h1>

          <p className="hero-lead desktop-only-block">
            From celebration layer cakes and swirled buttercream cupcakes to brown-butter cookies,
            flaky pastries, country loaves, and chilled house-cultured yogurt for your kitchen.
            Order online for fast counter pickup or neighborhood delivery.
          </p>

          <p className="hero-mobile-sub">
            Tap any category below to order cakes, cupcakes, cookies, yogurt &amp; fresh bakes.
          </p>

          <div className="hero-actions desktop-only-flex">
            <a href="#menu" className="btn btn-caramel btn-lg">
              Shop the bakery
            </a>
            <button type="button" className="btn btn-outline btn-lg" onClick={onOrderCake}>
              Order Cupcake Box ($19.50)
            </button>
          </div>

          {!isSignedIn && (
            <p className="desktop-only-block" style={{ margin: '-1rem 0 1.45rem', fontSize: '0.88rem', color: 'var(--cocoa)' }}>
              Earn 50 welcome Crumb Points —{' '}
              <button
                type="button"
                onClick={onOpenAuth}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: 'var(--caramel)',
                  fontWeight: 600,
                  textDecoration: 'underline',
                }}
              >
                create a free bakery account
              </button>
            </p>
          )}

          <div className="hero-facts desktop-only-grid">
            <div>
              <span className="hero-fact-value">Cakes &amp; Cookies</span>
              <span className="hero-fact-label">Cupcakes, tarts &amp; celebration cakes</span>
            </div>
            <div>
              <span className="hero-fact-value">Fresh Kitchen</span>
              <span className="hero-fact-label">House yogurt, jams &amp; granola</span>
            </div>
            <div>
              <span className="hero-fact-value">Free delivery</span>
              <span className="hero-fact-label">On bakery orders over $35</span>
            </div>
          </div>
        </div>

        <div className="hero-visual desktop-only-block">
          <div className="hero-photo-frame">
            <img
              src="/images/celebration-cake.jpg"
              alt="Freshly frosted layered celebration cake and baked treats at Tamuvella Bakery"
            />
          </div>

          <div className="hero-batch-card">
            <div className="hero-batch-top">
              <Flame size={15} />
              <span>Fresh on the counter</span>
            </div>
            <p className="hero-batch-title">Cakes, Cupcakes &amp; Kitchen Jars</p>
            <p className="hero-batch-note">
              Celebration cakes, warm chocolate chunk cookies, croissants, and chilled honey yogurt ready now.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
