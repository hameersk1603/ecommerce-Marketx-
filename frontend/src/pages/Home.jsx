import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getProducts, getFeatured, addToCart, addToWishlist } from '../services/api';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [toast, setToast] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const navigate = useNavigate();

  const categories = ['all', 'smartphones', 'laptops', 'fragrances', 'skincare', 'groceries', 'furniture'];

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const [prodRes, featRes] = await Promise.all([getProducts(), getFeatured()]);
      setProducts(prodRes.data);
      setFeatured(featRes.data);
    } catch (e) {}
    finally { setLoading(false); }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleAddToCart = async (e, product) => {
    e.stopPropagation();
    try {
      await addToCart({ userId: user.id, productId: product.id, productName: product.name, productImage: product.image, productPrice: product.price, quantity: 1 });
      showToast('✅ Added to cart!');
    } catch (e) { showToast('❌ Failed to add'); }
  };

  const handleWishlist = async (e, product) => {
    e.stopPropagation();
    try {
      await addToWishlist({ userId: user.id, productId: product.id, productName: product.name, productImage: product.image, productPrice: product.price });
      showToast('❤️ Added to wishlist!');
    } catch (e) { showToast('Already in wishlist'); }
  };

  const filtered = activeCategory === 'all' ? products : products.filter(p => p.category?.toLowerCase().includes(activeCategory));

  const renderStars = (rating) => {
    return [1,2,3,4,5].map(i => (
      <span key={i} style={{ color: i <= Math.round(rating) ? '#fbbf24' : '#e2e8f0', fontSize: '12px' }}>★</span>
    ));
  };

  return (
    <div style={s.page}>
      <Navbar />

      {/* Hero */}
      <div style={s.hero}>
        <div style={s.heroContent}>
          <div style={s.heroBadge}>🔥 New Arrivals</div>
          <h1 style={s.heroTitle}>Discover Amazing<br /><span style={s.heroAccent}>Products</span></h1>
          <p style={s.heroSub}>Shop from thousands of products at unbeatable prices</p>
          <div style={s.heroButtons}>
            <button style={s.heroBtn} onClick={() => navigate('/search?q=')}>🛍️ Shop Now</button>
            <button style={s.heroBtn2} onClick={() => navigate('/orders')}>📦 My Orders</button>
          </div>
        </div>
        <div style={s.heroImage}>
          <div style={s.heroCard}>
            <div style={s.heroCardIcon}>🛒</div>
            <div style={s.heroCardText}>
              <div style={s.heroCardTitle}>{products.length}+ Products</div>
              <div style={s.heroCardSub}>Ready to shop</div>
            </div>
          </div>
        </div>
      </div>

      <div style={s.container}>

        {/* Featured Banner */}
        {featured.length > 0 && (
          <div style={s.section}>
            <div style={s.sectionHeader}>
              <h2 style={s.sectionTitle}>⭐ Featured Products</h2>
              <button style={s.seeAll} onClick={() => setActiveCategory('all')}>See All</button>
            </div>
            <div style={s.featuredGrid}>
              {featured.slice(0, 4).map(p => (
                <div key={p.id} style={s.featuredCard} onClick={() => navigate(`/product/${p.id}`)}>
                  <div style={s.featuredImgWrap}>
                    <img src={p.image} alt={p.name} style={s.featuredImg} onError={e => e.target.src='https://via.placeholder.com/200'} />
                    <div style={s.featuredBadge}>Featured</div>
                  </div>
                  <div style={s.featuredInfo}>
                    <div style={s.featuredName}>{p.name}</div>
                    <div style={s.featuredPrice}>₹{p.price?.toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Categories */}
        <div style={s.section}>
          <div style={s.sectionHeader}>
            <h2 style={s.sectionTitle}>🛍️ All Products</h2>
          </div>
          <div style={s.categoryTabs}>
            {categories.map(cat => (
              <button key={cat} style={{ ...s.catTab, ...(activeCategory === cat ? s.catTabActive : {}) }}
                onClick={() => setActiveCategory(cat)}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div style={s.loadingGrid}>
            {[...Array(8)].map((_, i) => (
              <div key={i} style={s.skeleton} />
            ))}
          </div>
        ) : (
          <div style={s.productsGrid}>
            {filtered.length === 0 ? (
              <div style={s.empty}>
                <div style={{ fontSize: '48px' }}>📦</div>
                <p>No products found. <button style={s.syncBtn} onClick={async () => { await fetch('http://localhost:8081/api/products/sync/dummyjson', { method: 'POST' }); loadProducts(); }}>Sync Products</button></p>
              </div>
            ) : filtered.map(p => (
              <div key={p.id} style={s.productCard} onClick={() => navigate(`/product/${p.id}`)}>
                <div style={s.productImgWrap}>
                  <img src={p.image} alt={p.name} style={s.productImg} onError={e => e.target.src='https://via.placeholder.com/200'} />
                  {p.originalPrice && p.originalPrice > p.price && (
                    <div style={s.discountBadge}>
                      -{Math.round((1 - p.price / p.originalPrice) * 100)}%
                    </div>
                  )}
                  <div style={s.productOverlay}>
                    <button style={s.wishBtn} onClick={e => handleWishlist(e, p)}>❤️</button>
                  </div>
                </div>
                <div style={s.productInfo}>
                  <div style={s.productCategory}>{p.category}</div>
                  <div style={s.productName}>{p.name}</div>
                  <div style={s.productRating}>
                    {renderStars(p.rating || 0)}
                    <span style={s.ratingText}>({p.reviewCount || 0})</span>
                  </div>
                  <div style={s.productPriceRow}>
                    <div style={s.productPrice}>₹{p.price?.toFixed(2)}</div>
                    {p.originalPrice && p.originalPrice > p.price && (
                      <div style={s.originalPrice}>₹{p.originalPrice?.toFixed(2)}</div>
                    )}
                  </div>
                  <button style={s.addToCartBtn} onClick={e => handleAddToCart(e, p)}>
                    🛒 Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && <div style={s.toast}>{toast}</div>}
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#f8fafc' },
  container: { maxWidth: '1280px', margin: '0 auto', padding: '0 24px 40px' },

  // Hero
  hero: { background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)', padding: '60px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '100%' },
  heroContent: { maxWidth: '1280px', margin: '0 auto', flex: 1 },
  heroBadge: { display: 'inline-block', background: 'rgba(255,255,255,0.2)', color: 'white', padding: '6px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '600', marginBottom: '16px' },
  heroTitle: { fontSize: '52px', fontWeight: '800', color: 'white', lineHeight: '1.1', marginBottom: '16px' },
  heroAccent: { color: '#fbbf24' },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: '18px', marginBottom: '32px' },
  heroButtons: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  heroBtn: { padding: '14px 28px', background: 'white', color: '#6366f1', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s' },
  heroBtn2: { padding: '14px 28px', background: 'rgba(255,255,255,0.15)', color: 'white', border: '2px solid rgba(255,255,255,0.4)', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  heroImage: { flexShrink: 0 },
  heroCard: { background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', borderRadius: '20px', padding: '24px', display: 'flex', alignItems: 'center', gap: '16px', color: 'white' },
  heroCardIcon: { fontSize: '40px' },
  heroCardTitle: { fontSize: '20px', fontWeight: '800' },
  heroCardSub: { fontSize: '13px', opacity: 0.8 },

  // Sections
  section: { marginBottom: '16px', marginTop: '32px' },
  sectionHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' },
  sectionTitle: { fontSize: '22px', fontWeight: '700', color: '#0f172a' },
  seeAll: { background: 'none', border: 'none', color: '#6366f1', fontWeight: '600', cursor: 'pointer', fontSize: '14px' },

  // Featured
  featuredGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' },
  featuredCard: { background: 'white', borderRadius: '16px', overflow: 'hidden', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', transition: 'all 0.2s', border: '1px solid #e2e8f0' },
  featuredImgWrap: { position: 'relative', height: '160px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  featuredImg: { width: '100%', height: '100%', objectFit: 'contain', padding: '12px' },
  featuredBadge: { position: 'absolute', top: '8px', left: '8px', background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: 'white', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' },
  featuredInfo: { padding: '12px' },
  featuredName: { fontSize: '13px', fontWeight: '600', color: '#0f172a', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  featuredPrice: { fontSize: '15px', fontWeight: '700', color: '#6366f1' },

  // Category tabs
  categoryTabs: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' },
  catTab: { padding: '8px 18px', background: 'white', border: '2px solid #e2e8f0', borderRadius: '20px', fontSize: '13px', fontWeight: '500', cursor: 'pointer', transition: 'all 0.2s', color: '#64748b' },
  catTabActive: { background: 'linear-gradient(135deg, #6366f1, #4f46e5)', border: '2px solid transparent', color: 'white' },

  // Products Grid
  productsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' },
  loadingGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' },
  skeleton: { height: '320px', background: 'linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%)', backgroundSize: '200px 100%', animation: 'shimmer 1.5s infinite', borderRadius: '16px' },
  productCard: { background: 'white', borderRadius: '16px', overflow: 'hidden', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', transition: 'all 0.2s', border: '1px solid #e2e8f0', position: 'relative' },
  productImgWrap: { position: 'relative', height: '200px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  productImg: { width: '100%', height: '100%', objectFit: 'contain', padding: '16px', transition: 'transform 0.3s' },
  discountBadge: { position: 'absolute', top: '8px', left: '8px', background: '#ef4444', color: 'white', padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: '700' },
  productOverlay: { position: 'absolute', top: '8px', right: '8px', display: 'flex', flexDirection: 'column', gap: '6px' },
  wishBtn: { background: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', fontSize: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  productInfo: { padding: '14px' },
  productCategory: { fontSize: '11px', color: '#6366f1', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' },
  productName: { fontSize: '14px', fontWeight: '600', color: '#0f172a', marginBottom: '6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  productRating: { display: 'flex', alignItems: 'center', gap: '2px', marginBottom: '8px' },
  ratingText: { fontSize: '11px', color: '#94a3b8', marginLeft: '4px' },
  productPriceRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' },
  productPrice: { fontSize: '17px', fontWeight: '700', color: '#0f172a' },
  originalPrice: { fontSize: '13px', color: '#94a3b8', textDecoration: 'line-through' },
  addToCartBtn: { width: '100%', padding: '10px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },

  // Empty
  empty: { gridColumn: '1/-1', textAlign: 'center', padding: '60px', color: '#64748b' },
  syncBtn: { background: '#6366f1', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', marginLeft: '8px' },

  // Toast
  toast: { position: 'fixed', bottom: '24px', right: '24px', background: '#0f172a', color: 'white', padding: '12px 20px', borderRadius: '12px', fontSize: '14px', fontWeight: '500', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', zIndex: 9999, animation: 'fadeIn 0.3s ease' },
};