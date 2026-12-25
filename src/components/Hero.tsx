import { Clock, Flame } from 'lucide-react';
import { OVEN_SCHEDULE } from '../data/menu';

interface HeroProps {
  onOrderBox: () => void;
  onOpenAuth: () => void;
  isSignedIn: boolean;
}

export function Hero({ onOrderBox, onOpenAuth, isSignedIn }: HeroProps) {
  return (
    <>
      <section id="top" className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-emblem-row">
              <img
                src="/logo.svg"
                alt="Tamuvella Bakery crest"
                className="hero-logo-stamp"
              />
              <div className="hero-est">
                <strong>Tamuvella Bakery</strong>
                Hand-laminated pastries &amp; wild-fermented hearth loaves baked fresh from 6:30 AM.
              </div>
            </div>

            <h1 className="hero-title">
              Warm butter layers, pulled golden from the stone deck every morning.
            </h1>

            <p className="hero-lead">
              Every Tamuvella croissant begins three days before sunrise with cultured butter,
              stone-milled flour, and patient cold fermentation. Reserve your pastry box online for
              counter pickup or neighborhood delivery.
            </p>

            <div className="hero-actions">
              <a href="#menu" className="btn btn-caramel btn-lg">
                Browse today&apos;s bakes
              </a>
              <button type="button" className="btn btn-outline btn-lg" onClick={onOrderBox}>
                Order Morning Box ($28)
              </button>
            </div>

            {!isSignedIn && (
              <p style={{ margin: '-1rem 0 1.45rem', fontSize: '0.88rem', color: 'var(--cocoa)' }}>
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
                  create a free bakehouse account
                </button>
              </p>
            )}

            <div className="hero-facts">
              <div>
                <span className="hero-fact-value">72 hours</span>
                <span className="hero-fact-label">Cold butter lamination</span>
              </div>
              <div>
                <span className="hero-fact-value">5 pulls daily</span>
                <span className="hero-fact-label">Straight from deck ovens</span>
              </div>
              <div>
                <span className="hero-fact-value">Free delivery</span>
                <span className="hero-fact-label">On pastry boxes over $35</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-photo-frame">
              <img
                src="/images/hero-bakehouse.jpg"
                alt="Freshly baked flaky butter croissants on a walnut board beside a ceramic espresso cup at Tamuvella Bakery"
              />
            </div>

            <div className="hero-batch-card">
              <div className="hero-batch-top">
                <Flame size={15} />
                <span>Warm out of the oven</span>
              </div>
              <p className="hero-batch-title">Signature Butter Croissants</p>
              <p className="hero-batch-note">
                18 pastries remaining from the 6:30 AM batch. Next warm pull at 9:30 AM.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="schedule" className="schedule-band" aria-label="Daily oven schedule">
        <div className="container">
          <div className="schedule-head">
            <h2>Today&apos;s deck-oven schedule</h2>
            <p>
              <Clock
                size={15}
                style={{ display: 'inline', verticalAlign: '-2px', marginRight: '0.35rem' }}
              />
              Reserve any batch ahead and pick it up still crackling.
            </p>
          </div>

          <div className="schedule-track">
            {OVEN_SCHEDULE.map((stop) => (
              <article
                key={stop.time}
                className={`schedule-stop ${stop.warmNow ? 'is-warm' : ''}`}
              >
                <div className="schedule-time-row">
                  <span className="schedule-time">{stop.time}</span>
                  {stop.warmNow && <span className="warm-pill">Warm now</span>}
                </div>
                <div className="schedule-batch">{stop.batch}</div>
                <div className="schedule-note">{stop.note}</div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
