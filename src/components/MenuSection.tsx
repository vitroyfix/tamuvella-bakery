import { Clock, Heart, Minus, Plus, Search } from 'lucide-react';
import { CATEGORIES } from '../data/menu';
import type { CartItem, CategoryId, Product } from '../types';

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
  const filtered = products.filter((p) => {
    const matchesCat = activeCategory === 'all' || p.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tastingNotes.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const getQty = (id: string) =>
    cart.find((item) => item.product.id === id)?.quantity ?? 0;

  return (
    <section id="menu" className="menu-section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Bakery &amp; Kitchen Menu</h2>
            <p className="section-subtitle desktop-only-block">
              Celebration cakes, cupcakes, warm cookies, homemade yogurt &amp; pantry jars,
              croissants, and crusty loaves made fresh every day.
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

          <div className="search-box">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              className="search-input"
              placeholder="Search cakes, cupcakes, cookies, yogurt..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search bakery menu"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <h3>No bakes match &ldquo;{searchQuery}&rdquo;</h3>
            <p>Try clearing your filter or browsing all warm pastries on the counter today.</p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                onCategoryChange('all');
                onSearchChange('');
              }}
            >
              Show all bakes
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
