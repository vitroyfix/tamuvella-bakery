import { Award, Clock, MapPin } from 'lucide-react';
import { OVEN_SCHEDULE } from '../data/menu';
import type { User } from '../types';

interface StorySectionProps {
  user: User | null;
  onOpenAuth: () => void;
  onOpenAccount: () => void;
}

export function StorySection({ user, onOpenAuth, onOpenAccount }: StorySectionProps) {
  return (
    <>
      <section id="schedule" className="schedule-band" aria-label="Daily bakery schedule">
        <div className="container">
          <div className="schedule-head">
            <h2>Today&apos;s kitchen &amp; oven schedule</h2>
            <p>
              <Clock
                size={15}
                style={{ display: 'inline', verticalAlign: '-2px', marginRight: '0.35rem' }}
              />
              Pre-order cakes, cookies, pastries, or chilled yogurt for any pickup window.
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
                  {stop.warmNow && <span className="warm-pill">Ready now</span>}
                </div>
                <div className="schedule-batch">{stop.batch}</div>
                <div className="schedule-note">{stop.note}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="craft" className="story-section">
        <div className="container story-grid">
          <div className="story-photo-wrap">
            <img
              src="/images/baker-craft.jpg"
              alt="Artisan baker preparing fresh dough in the Tamuvella Bakery kitchen"
            />
          </div>

          <div>
            <h2 className="story-title">
              A neighborhood bakery &amp; kitchen stocked for every table.
            </h2>
            <p className="story-body">
              Tamuvella is more than morning pastries — it&apos;s your everyday bakery and home
              kitchen counter. Whether you need a birthday layer cake, a box of cupcakes for the
              office, warm chocolate chunk cookies after school, crusty loaves, or thick homemade
              yogurt and jams for breakfast, everything is made in small batches with real butter
              and honest ingredients.
            </p>

            <div className="story-pillars">
              <div className="pillar">
                <h3>Celebration Cakes &amp; Cupcakes</h3>
                <p>Frosted fresh daily with real vanilla bean buttercream, dark cocoa ganache, and ripe fruit.</p>
              </div>
              <div className="pillar">
                <h3>Cookies &amp; Flaky Pastries</h3>
                <p>Warm brown-butter cookies, hand-laminated croissants, and spiced cardamom brioche rolls.</p>
              </div>
              <div className="pillar">
                <h3>Homemade Yogurt &amp; Pantry</h3>
                <p>Slow-cultured creamy Greek-style yogurt, drinking yogurt, fruit jams, and toasted granola.</p>
              </div>
              <div className="pillar">
                <h3>Fresh Breads &amp; Loaves</h3>
                <p>Naturally fermented country sourdough and herb-roasted loaves baked on hot hearth stone.</p>
              </div>
            </div>

            <a href="#menu" className="btn btn-caramel btn-lg">
              Start your order
            </a>
          </div>
        </div>
      </section>

      <section id="visit" className="visit-section">
        <div className="container visit-grid">
          <div className="visit-card">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--caramel)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              <MapPin size={16} />
              <span>The Bakery &amp; Kitchen Counter</span>
            </div>
            <h2>Stop by for fresh cakes, cookies &amp; kitchen jars</h2>
            <p style={{ color: 'var(--cocoa)', margin: 0, maxWidth: '50ch' }}>
              Order online to skip the counter line, pick up a celebration cake, or stock up on
              homemade yogurt, granola, and warm loaves for the week.
            </p>

            <div className="visit-details">
              <div className="visit-item">
                <strong>Address</strong>
                <span>214 Cedar &amp; Hearth Lane, Westlands</span>
              </div>
              <div className="visit-item">
                <strong>Hours</strong>
                <span>Tue – Sun, 6:30 AM – 5:00 PM (Mon kitchen prep)</span>
              </div>
              <div className="visit-item">
                <strong>Pre-order Pickup</strong>
                <span>Express window at the left counter</span>
              </div>
              <div className="visit-item">
                <strong>Custom Cakes &amp; Catering</strong>
                <span>hello@tamuvella.com · +1 (555) 234-8900</span>
              </div>
            </div>
          </div>

          <div className="rewards-card">
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--espresso)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                <Award size={17} />
                <span>Tamuvella Crumb Rewards</span>
              </div>
              <h2>Earn free treats on every bakery &amp; kitchen order</h2>
              <p style={{ color: 'var(--cocoa)', margin: '0 0 1.25rem' }}>
                Sign in or create a free account to save your delivery address, view past receipts,
                reorder favorites in one tap, and earn 1 Crumb Point per dollar spent. New members
                start with 50 welcome points.
              </p>
            </div>

            <div>
              {user ? (
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={onOpenAccount}
                >
                  Open your account ({user.crumbPoints} pts)
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={onOpenAuth}
                >
                  Create your free account
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
