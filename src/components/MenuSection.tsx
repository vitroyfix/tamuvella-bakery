import { useState } from 'react';
import { Clock, Heart, Minus, Plus, Search, ShieldCheck } from 'lucide-react';
import { ALLERGEN_FILTERS, CATEGORIES } from '../data/menu';
import type { AllergenId, CartItem, CategoryId, Product } from '../types';

interface MenuSectionProps {
  products: Product[];
  activeCategory: CategoryId;
  searchQuery: string;
  cart: CartItem[];
  favoriteIds: string[];
  onCategoryChange: (cat: CategoryId) => void;
  onSearchChange: (q: string) => void;
  onAdd: (product: Product) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onToggleFavorite: (productId: string) => void;
}

export function MenuSection({
  products,
  activeCategory,
  searchQuery,
  cart,
  favoriteIds,
  onCategoryChange,
  onSearchChange,
  onAdd,
  onUpdateQty,
  onToggleFavorite,
}: MenuSectionProps) {
  const [excludedAllergens, setExcludedAllergens] = useState<AllergenId[]>([]);
  const [showAllergensPanel, setShowAllergensPanel] = useState(false);

  const toggleAllergen = (allergen: AllergenId) => {
    setExcludedAllergens((prev) =>
      prev.includes(allergen) ? prev.filter((a) => a !== allergen) : [...prev, allergen]
    );
  };

  const filtered = products.filter((p) => {
    const matchesCat = activeCategory === 'all' || p.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tastingNotes.toLowerCase().includes(q) ||
      (p.dietaryTags?.some((t) => t.toLowerCase().includes(q)) ?? false);
    const matchesAllergens =
      excludedAllergens.length === 0 ||
      excludedAllergens.every((excluded) => !p.allergens.includes(excluded));
    return matchesCat && matchesQuery && matchesAllergens;
  });

  const getQty = (id: string) =>
    cart.find((item) => item.product.id === id)?.quantity ?? 0;

  return (
    <section id="menu" className="menu-section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Bakery, Juices &amp; Kitchen Menu</h2>
            <p className="section-subtitle desktop-only-block">
              Celebration cakes, cupcakes, warm cookies, fresh cold-pressed juices, homemade
              yogurt, savory pies, donuts, pastries, and crusty loaves — with full allergen labels.
            </p>
          </div>
          <p className="menu-count-meta" style={{ margin: 0, fontSize: '0.86rem', color: 'var(--cocoa)' }}>
            {filtered.length} items ready to order
          </p>
        </div>

        <div className="menu-controls">
          <div className="category-tabs" role="tablist" aria-label="Menu categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                className={`category-tab ${activeCategory === cat.id ? 'is-active' : ''}`}
                onClick={() => onCategoryChange(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="menu-tools-row">
            <div className="search-box">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                className="search-input"
                placeholder="Search cakes, juices, yogurt, pies, cookies..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label="Search bakery menu"
              />
            </div>

            <button
              type="button"
              className={`allergen-toggle-btn ${
                showAllergensPanel || excludedAllergens.length > 0 ? 'is-active' : ''
              }`}
              onClick={() => setShowAllergensPanel((v) => !v)}
              aria-expanded={showAllergensPanel}
            >
              <ShieldCheck size={16} />
              <span>
                Allergens
                {excludedAllergens.length > 0 ? ` (${excludedAllergens.length})` : ''}
              </span>
            </button>
          </div>

          {(showAllergensPanel || excludedAllergens.length > 0) && (
            <div className="allergen-bar" role="group" aria-label="Allergen exclusion filters">
              <span className="allergen-bar-label">Filter safe items:</span>
              <div className="allergen-chips">
                {ALLERGEN_FILTERS.map((item) => {
                  const active = excludedAllergens.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`allergen-chip ${active ? 'is-selected' : ''}`}
                      onClick={() => toggleAllergen(item.id)}
                      aria-pressed={active}
                    >
                      {active ? '✓ ' : ''}
                      {item.label}
                    </button>
                  );
                })}
                {excludedAllergens.length > 0 && (
                  <button
                    type="button"
                    className="allergen-clear"
                    onClick={() => setExcludedAllergens([])}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <h3>No items match your current filter</h3>
            <p>
              Try removing an allergen filter or switching back to All Items to see everything on
              the counter today.
            </p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                onCategoryChange('all');
                onSearchChange('');
                setExcludedAllergens([]);
              }}
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map((product) => {
              const qty = getQty(product.id);
              const isLiked = favoriteIds.includes(product.id);

              return (
                <article key={product.id} className="product-card">
                  <div className="product-media">
                    <img src={product.image} alt={product.name} loading="lazy" />
                    {product.badge && <span className="product-badge">{product.badge}</span>}
                    <button
                      type="button"
                      className={`favorite-btn ${isLiked ? 'is-liked' : ''}`}
                      onClick={() => onToggleFavorite(product.id)}
                      aria-label={
                        isLiked
                          ? `Remove ${product.name} from favorites`
                          : `Save ${product.name} to favorites`
                      }
                    >
                      <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div className="product-body">
                    <div className="product-top">
                      <h3 className="product-name">{product.name}</h3>
                      <span className="product-price">${product.price.toFixed(2)}</span>
                    </div>
                    <div className="product-unit">{product.unit}</div>
                    <p className="product-desc">{product.description}</p>

                    <div className="product-allergens">
                      {product.allergens.length === 0 ? (
                        <span className="allergen-safe-pill">
                          <ShieldCheck size={12} aria-hidden="true" />
                          Top-6 allergen free
                        </span>
                      ) : (
                        <span className="allergen-contains-text">
                          <strong>Contains:</strong> {product.allergens.join(', ')}
                        </span>
                      )}
                    </div>

                    <p className="product-notes">
                      <strong>Tasting notes:</strong> {product.tastingNotes}
                    </p>

                    <div className="product-footer">
                      <span className="product-bake-time">
                        <Clock size={14} aria-hidden="true" />
                        {product.bakeTime}
                      </span>

                      {qty > 0 ? (
                        <div className="qty-stepper" aria-label={`Quantity for ${product.name}`}>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, -1)}
                            aria-label={`Remove one ${product.name}`}
                          >
                            <Minus size={14} />
                          </button>
                          <span>{qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, 1)}
                            aria-label={`Add one more ${product.name}`}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => onAdd(product)}
                        >
                          <Plus size={15} />
                          Add to box
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
