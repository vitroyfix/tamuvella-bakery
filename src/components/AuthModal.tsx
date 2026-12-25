import { useState, type FormEvent } from 'react';
import { Sparkles, X } from 'lucide-react';
import { signIn, signUp } from '../services/auth';
import type { User } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'signin' | 'signup';
  onClose: () => void;
  onAuthenticated: (user: User, message: string) => void;
}

export function AuthModal({
  isOpen,
  initialMode = 'signin',
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'signin') {
        const res = await signIn(email, password);
        if (res.error || !res.user) {
          setError(res.error ?? 'Could not sign in.');
        } else {
          onAuthenticated(res.user, `Welcome back, ${res.user.name.split(' ')[0]}`);
        }
      } else {
        const res = await signUp({ name, email, password, phone, address, city });
        if (res.error || !res.user) {
          setError(res.error ?? 'Could not create account.');
        } else {
          onAuthenticated(
            res.user,
            `Account created — 50 welcome Crumb Points added to your profile`
          );
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await signIn('amara@tamuvella.com', 'tamuvella123');
      if (res.user) {
        onAuthenticated(res.user, 'Signed in as Amara Okafor (Demo Member)');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="backdrop backdrop-center"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in or create a Tamuvella Bakery account"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <img
              src="/logo.svg"
              alt="Tamuvella"
              style={{ width: 38, height: 38, borderRadius: 9, border: '1px solid var(--line)' }}
            />
            <div>
              <h2 className="panel-title">Tamuvella Account</h2>
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--cocoa)' }}>
                Save addresses, track orders, and earn Crumb Rewards
              </p>
            </div>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close sign in dialog">
            <X size={18} />
          </button>
        </div>

        <div className="panel-body">
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              className={`auth-tab ${mode === 'signin' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('signin');
                setError(null);
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`auth-tab ${mode === 'signup' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
            >
              Create account
            </button>
          </div>

          {error && <div className="alert-error">{error}</div>}

          <form className="form-grid" onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <div className="field">
                <label htmlFor="auth-name">Full name</label>
                <input
                  id="auth-name"
                  className="input"
                  type="text"
                  required
                  placeholder="e.g. Nadia Mwangi"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">Email address</label>
              <input
                id="auth-email"
                className="input"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                className="input"
                type="password"
                required
                minLength={6}
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {mode === 'signup' && (
              <>
                <div className="form-row-2">
                  <div className="field">
                    <label htmlFor="auth-phone">Phone (optional)</label>
                    <input
                      id="auth-phone"
                      className="input"
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="auth-city">Neighborhood / City</label>
                    <input
                      id="auth-city"
                      className="input"
                      type="text"
                      placeholder="Westlands"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="auth-address">Delivery street address (optional)</label>
                  <input
                    id="auth-address"
                    className="input"
                    type="text"
                    placeholder="Street & apartment number"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn btn-caramel btn-lg btn-full"
              disabled={loading}
            >
              {loading
                ? 'Just a moment...'
                : mode === 'signin'
                  ? 'Sign in to Tamuvella'
                  : 'Create account & earn 50 pts'}
            </button>
          </form>

          <div className="demo-callout">
            <div>
              <strong style={{ color: 'var(--espresso)', display: 'block' }}>
                Want to explore right away?
              </strong>
              <span>Use our sample member account (amara@tamuvella.com) with past orders.</span>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleDemoLogin}
              disabled={loading}
            >
              <Sparkles size={14} />
              Sign in as demo member
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
