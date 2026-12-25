import { Award, MapPin } from 'lucide-react';
import type { User } from '../types';

interface StorySectionProps {
  user: User | null;
  onOpenAuth: () => void;
  onOpenAccount: () => void;
}

export function StorySection({ user, onOpenAuth, onOpenAccount }: StorySectionProps) {
  return (
    <>
      <section id="craft" className="story-section">
        <div className="container story-grid">
          <div className="story-photo-wrap">
            <img
              src="/images/baker-craft.jpg"
              alt="Baker hands laminating golden butter pastry dough on a flour-dusted oak bench at Tamuvella Bakery"
            />
          </div>

          <div>
            <h2 className="story-title">
              Baked by hand, folded with heart, never rushed for the shelf.
            </h2>
            <p className="story-body">
              Tamuvella started as a single deck oven and a mother sourdough starter tended every
              dawn. The heart hidden inside our croissant emblem is how we shape every morning:
              cultured high-fat butter, single-origin dark cocoa, freshly cracked green cardamom,
              and local stone-ground wheat.
            </p>

            <div className="story-pillars">
              <div className="pillar">
                <h3>Cultured Normandy-style butter</h3>
                <p>84% butterfat sheets folded by hand for crisp edges and a melting honeycomb center.</p>
              </div>
              <div className="pillar">
                <h3>36-hour wild sourdough</h3>
                <p>Naturally leavened loaves with zero commercial yeast, baked on volcanic hearth stone.</p>
              </div>
              <div className="pillar">
                <h3>Small-batch warm pulls</h3>
                <p>Five timed bakes between 6:30 AM and 12:30 PM so afternoon visitors still catch warm bread.</p>
              </div>
              <div className="pillar">
                <h3>Keepsake wax-lined boxes</h3>
                <p>Packed in unbleached kraft boxes with personalized gift notes for tables and studios.</p>
              </div>
            </div>

            <a href="#menu" className="btn btn-caramel btn-lg">
              Build your pastry box
            </a>
          </div>
        </div>
      </section>

      <section id="visit" className="visit-section">
        <div className="container visit-grid">
          <div className="visit-card">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--caramel)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              <MapPin size={16} />
              <span>The Bakehouse Counter</span>
            </div>
            <h2>Stop by for a warm croissant and espresso</h2>
            <p style={{ color: 'var(--cocoa)', margin: 0, maxWidth: '50ch' }}>
              Order online to skip the morning line, or sit by the sunlit oak counter while the
              second sourdough pull comes off the stone.
            </p>

            <div className="visit-details">
              <div className="visit-item">
                <strong>Address</strong>
                <span>214 Cedar &amp; Hearth Lane, Westlands</span>
              </div>
              <div className="visit-item">
                <strong>Hours</strong>
                <span>Tue – Sun, 6:30 AM – 4:00 PM (Mon resting dough)</span>
              </div>
              <div className="visit-item">
                <strong>Pre-order Pickup</strong>
                <span>Express window at the left counter</span>
              </div>
              <div className="visit-item">
                <strong>Catering &amp; Custom Boxes</strong>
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
              <h2>Earn warm pastries on every order</h2>
              <p style={{ color: 'var(--cocoa)', margin: '0 0 1.25rem' }}>
                Sign in or create a free bakehouse account to save your delivery address, view past
                receipts, reorder in one click, and earn 1 Crumb Point per dollar spent. New members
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
