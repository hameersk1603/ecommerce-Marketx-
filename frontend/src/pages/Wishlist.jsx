import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getWishlist, removeFromWishlist, addToCart } from '../services/api';

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const navigate = useNavigate();

  useEffect(() => { loadWishlist(); }, []);

  const loadWishlist = async () => {
    try {
      const res = await getWishlist(user.id);
      setWishlist(res.data);
    } catch (e) {}
    finally { setLoading(false); }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleRemove = async (item) => {
    try {
      await removeFromWishlist(user.id, item.productId);
      setWishlist(prev => prev.filter(w => w.id !== item.id));
      showToast('💔 Removed from wishlist');
    } catch (e) {}
  };

  const handleAddToCart = async (item) => {
    try {
      await addToCart({ userId: user.id, productId: item.productId, productName: item.productName, productImage: item.productImage, productPrice: item.productPrice, quantity: 1 });
      showToast('✅ Added to cart!');
    } catch (e) { showToast('❌ Failed'); }
  };

  if (loading) return <div style={s.page}><Navbar /><div style={s.loading}><div style={s.spinner} /></div></div>;

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.container}>
        <h1 style={s.pageTitle}>❤️ My Wishlist</h1>
        {wishlist.length === 0 ? (
          <div style={s.empty}>
            <div style={s.emptyIcon}>❤️</div>
            <h2 style={s.emptyTitle}>Your wishlist is empty</h2>
            <p style={s.emptySub}>Save products you love!</p>
            <button style={s.shopBtn} onClick={() => navigate('/')}>🛍️ Explore Products</button>
          </div>
        ) : (
          <div style={s.grid}>
            {wishlist.map(item => (
              <div key={item.id} style={s.card}>
                <div style={s.imgWrap} onClick={() => navigate(`/product/${item.productId}`)}>
                  <img src={item.productImage} alt={item.productName} style={s.img}
                    onError={e => e.target.src='https://via.placeholder.com/200'} />
                  <button style={s.removeBtn} onClick={e => { e.stopPropagation(); handleRemove(item); }}>❤️</button>
                </div>
                <div style={s.info}>
                  <div style={s.name} onClick={() => navigate(`/product/${item.productId}`)}>{item.productName}</div>
                  <div style={s.price}>₹{item.productPrice?.toFixed(2)}</div>
                  <button style={s.cartBtn} onClick={() => handleAddToCart(item)}>🛒 Add to Cart</button>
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
  loading: { display: 'flex', justifyContent: 'center', padding: '80px' },
  spinner: { width: '40px', height: '40px', border: '3px solid #e2e8f0', borderTop: '3px solid #6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  pageTitle: { fontSize: '28px', fontWeight: '800', color: '#0f172a', marginBottom: '24px' },
  empty: { textAlign: 'center', padding: '80px', background: 'white', borderRadius: '20px' },
  emptyIcon: { fontSize: '64px', marginBottom: '16px' },
  emptyTitle: { fontSize: '24px', fontWeight: '700', color: '#0f172a', marginBottom: '8px' },
  emptySub: { color: '#64748b', marginBottom: '24px' },
  shopBtn: { padding: '12px 28px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' },
  card: { background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' },
  imgWrap: { position: 'relative', height: '200px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
  img: { width: '100%', height: '100%', objectFit: 'contain', padding: '16px' },
  removeBtn: { position: 'absolute', top: '8px', right: '8px', background: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', fontSize: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' },
  info: { padding: '16px' },
  name: { fontSize: '14px', fontWeight: '600', color: '#0f172a', marginBottom: '8px', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  price: { fontSize: '18px', fontWeight: '700', color: '#6366f1', marginBottom: '12px' },
  cartBtn: { width: '100%', padding: '10px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  toast: { position: 'fixed', bottom: '24px', right: '24px', background: '#0f172a', color: 'white', padding: '12px 20px', borderRadius: '12px', fontSize: '14px', fontWeight: '500', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', zIndex: 9999 },
};