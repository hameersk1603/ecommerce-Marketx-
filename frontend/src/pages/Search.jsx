import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { searchProducts, getByCategory, addToCart, addToWishlist } from '../services/api';

export default function Search() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const params = new URLSearchParams(location.search);
  const query = params.get('q');
  const category = params.get('category');

  useEffect(() => { loadProducts(); }, [location.search]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      let res;
      if (category) res = await getByCategory(category);
else if (query) res = await searchProducts(query);
else res = await searchProducts('');
setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (e) {}
    finally { setLoading(false); }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleAddToCart = async (e, product) => {
    e.stopPropagation();
    try {
      await addToCart({ userId: user.id, productId: product.id, productName: product.name, productImage: product.image, productPrice: product.price, quantity: 1 });
      showToast('✅ Added to cart!');
    } catch (e) { showToast('❌ Failed'); }
  };

  const handleWishlist = async (e, product) => {
    e.stopPropagation();
    try {
      await addToWishlist({ userId: user.id, productId: product.id, productName: product.name, productImage: product.image, productPrice: product.price });
      showToast('❤️ Added to wishlist!');
    } catch (e) { showToast('Already in wishlist'); }
  };

  const sorted = [...products].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
    return 0;
  });

  const renderStars = (rating) => [1,2,3,4,5].map(i => (
    <span key={i} style={{ color: i <= Math.round(rating) ? '#fbbf24' : '#e2e8f0', fontSize: '12px' }}>★</span>
  ));

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.container}>
        <div style={s.header}>
          <div>
            <h1 style={s.title}>
              {category ? `📂 ${category.charAt(0).toUpperCase() + category.slice(1)}` : `🔍 "${query}"`}
            </h1>
            <p style={s.subtitle}>{products.length} products found</p>
          </div>
          <select style={s.sortSelect} value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="default">Sort: Default</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        {loading ? (
          <div style={s.loadingGrid}>
            {[...Array(8)].map((_, i) => <div key={i} style={s.skeleton} />)}
          </div>
        ) : sorted.length === 0 ? (
          <div style={s.empty}>
            <div style={{ fontSize: '48px' }}>🔍</div>
            <h2>No products found</h2>
            <p>Try a different search term</p>
            <button style={s.homeBtn} onClick={() => navigate('/')}>Go to Home</button>
          </div>
        ) : (
          <div style={s.grid}>
            {sorted.map(p => (
              <div key={p.id} style={s.card} onClick={() => navigate(`/product/${p.id}`)}>
                <div style={s.imgWrap}>
                  <img src={p.image} alt={p.name} style={s.img} onError={e => e.target.src='https://via.placeholder.com/200'} />
                  {p.originalPrice && p.originalPrice > p.price && (
                    <div style={s.discBadge}>-{Math.round((1 - p.price/p.originalPrice)*100)}%</div>
                  )}
                  <button style={s.wishBtn} onClick={e => handleWishlist(e, p)}>❤️</button>
                </div>
                <div style={s.info}>
                  <div style={s.cat}>{p.category}</div>
                  <div style={s.name}>{p.name}</div>
                  <div style={s.stars}>{renderStars(p.rating || 0)}<span style={s.ratingText}>({p.reviewCount || 0})</span></div>
                  <div style={s.priceRow}>
                    <div style={s.price}>₹{p.price?.toFixed(2)}</div>
                    {p.originalPrice && p.originalPrice > p.price && <div style={s.origPrice}>₹{p.originalPrice?.toFixed(2)}</div>}
                  </div>
                  <button style={s.cartBtn} onClick={e => handleAddToCart(e, p)}>🛒 Add to Cart</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {toast && <div style={s.toast}>{toast}</div>}
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#f8fafc' },
  container: { maxWidth: '1280px', margin: '0 auto', padding: '24px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  title: { fontSize: '24px', fontWeight: '800', color: '#0f172a' },
  subtitle: { fontSize: '14px', color: '#64748b', marginTop: '4px' },
  sortSelect: { padding: '10px 16px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', background: 'white', cursor: 'pointer' },
  loadingGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' },
  skeleton: { height: '320px', background: 'linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%)', backgroundSize: '200px 100%', animation: 'shimmer 1.5s infinite', borderRadius: '16px' },
  empty: { textAlign: 'center', padding: '80px', color: '#64748b' },
  homeBtn: { marginTop: '16px', padding: '12px 28px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' },
  card: { background: 'white', borderRadius: '16px', overflow: 'hidden', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' },
  imgWrap: { position: 'relative', height: '200px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  img: { width: '100%', height: '100%', objectFit: 'contain', padding: '16px' },
  discBadge: { position: 'absolute', top: '8px', left: '8px', background: '#ef4444', color: 'white', padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: '700' },
  wishBtn: { position: 'absolute', top: '8px', right: '8px', background: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', fontSize: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' },
  info: { padding: '14px' },
  cat: { fontSize: '11px', color: '#6366f1', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' },
  name: { fontSize: '14px', fontWeight: '600', color: '#0f172a', marginBottom: '6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  stars: { display: 'flex', alignItems: 'center', gap: '2px', marginBottom: '8px' },
  ratingText: { fontSize: '11px', color: '#94a3b8', marginLeft: '4px' },
  priceRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' },
  price: { fontSize: '17px', fontWeight: '700', color: '#0f172a' },
  origPrice: { fontSize: '13px', color: '#94a3b8', textDecoration: 'line-through' },
  cartBtn: { width: '100%', padding: '10px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  toast: { position: 'fixed', bottom: '24px', right: '24px', background: '#0f172a', color: 'white', padding: '12px 20px', borderRadius: '12px', fontSize: '14px', fontWeight: '500', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', zIndex: 9999 },
};