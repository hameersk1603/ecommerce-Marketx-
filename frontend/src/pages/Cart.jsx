import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getCart, updateCartQty, removeFromCart, clearCart } from '../services/api';

export default function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const navigate = useNavigate();

  useEffect(() => { loadCart(); }, []);

  const loadCart = async () => {
    try {
      const res = await getCart(user.id);
      setCart(res.data);
    } catch (e) {}
    finally { setLoading(false); }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleQty = async (item, qty) => {
    try {
      await updateCartQty(item.id, qty);
      if (qty <= 0) setCart(prev => prev.filter(c => c.id !== item.id));
      else setCart(prev => prev.map(c => c.id === item.id ? { ...c, quantity: qty } : c));
    } catch (e) {}
  };

  const handleRemove = async (item) => {
    try {
      await removeFromCart(user.id, item.productId);
      setCart(prev => prev.filter(c => c.id !== item.id));
      showToast('🗑️ Removed from cart');
    } catch (e) {}
  };

  const handleClear = async () => {
    try {
      await clearCart(user.id);
      setCart([]);
      showToast('🗑️ Cart cleared');
    } catch (e) {}
  };

  const subtotal = cart.reduce((sum, item) => sum + item.productPrice * item.quantity, 0);
  const shipping = subtotal > 500 ? 0 : 49;
  const total = subtotal + shipping;

  if (loading) return <div style={s.page}><Navbar /><div style={s.loading}><div style={s.spinner} /></div></div>;

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.container}>
        <div style={s.pageHeader}>
          <h1 style={s.pageTitle}>🛒 Shopping Cart</h1>
          <span style={s.itemCount}>{cart.length} items</span>
        </div>

        {cart.length === 0 ? (
          <div style={s.empty}>
            <div style={s.emptyIcon}>🛒</div>
            <h2 style={s.emptyTitle}>Your cart is empty</h2>
            <p style={s.emptySub}>Add some products to get started!</p>
            <button style={s.shopBtn} onClick={() => navigate('/')}>🛍️ Continue Shopping</button>
          </div>
        ) : (
          <div style={s.cartLayout}>
            {/* Cart Items */}
            <div style={s.cartItems}>
              <div style={s.cartHeader}>
                <span>Product</span>
                <button style={s.clearBtn} onClick={handleClear}>🗑️ Clear All</button>
              </div>
              {cart.map(item => (
                <div key={item.id} style={s.cartItem}>
                  <img src={item.productImage} alt={item.productName} style={s.itemImg}
                    onError={e => e.target.src='https://via.placeholder.com/80'}
                    onClick={() => navigate(`/product/${item.productId}`)} />
                  <div style={s.itemInfo}>
                    <div style={s.itemName} onClick={() => navigate(`/product/${item.productId}`)}>{item.productName}</div>
                    <div style={s.itemPrice}>₹{item.productPrice?.toFixed(2)}</div>
                  </div>
                  <div style={s.qtyControl}>
                    <button style={s.qtyBtn} onClick={() => handleQty(item, item.quantity - 1)}>−</button>
                    <span style={s.qtyNum}>{item.quantity}</span>
                    <button style={s.qtyBtn} onClick={() => handleQty(item, item.quantity + 1)}>+</button>
                  </div>
                  <div style={s.itemTotal}>₹{(item.productPrice * item.quantity).toFixed(2)}</div>
                  <button style={s.removeBtn} onClick={() => handleRemove(item)}>🗑️</button>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div style={s.summary}>
              <h2 style={s.summaryTitle}>Order Summary</h2>
              <div style={s.summaryRow}>
                <span>Subtotal ({cart.length} items)</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div style={s.summaryRow}>
                <span>Shipping</span>
                <span style={{ color: shipping === 0 ? '#10b981' : '#0f172a' }}>
                  {shipping === 0 ? 'FREE' : `₹${shipping}`}
                </span>
              </div>
              {shipping > 0 && (
                <div style={s.freeShipping}>
                  Add ₹{(500 - subtotal).toFixed(2)} more for FREE shipping!
                </div>
              )}
              <div style={s.divider} />
              <div style={s.totalRow}>
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
              <button style={s.checkoutBtn} onClick={() => navigate('/checkout')}>
                ⚡ Proceed to Checkout
              </button>
              <button style={s.continueBtn} onClick={() => navigate('/')}>
                ← Continue Shopping
              </button>
            </div>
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
  pageHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' },
  pageTitle: { fontSize: '28px', fontWeight: '800', color: '#0f172a' },
  itemCount: { background: '#6366f1', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' },
  empty: { textAlign: 'center', padding: '80px', background: 'white', borderRadius: '20px' },
  emptyIcon: { fontSize: '64px', marginBottom: '16px' },
  emptyTitle: { fontSize: '24px', fontWeight: '700', color: '#0f172a', marginBottom: '8px' },
  emptySub: { color: '#64748b', marginBottom: '24px' },
  shopBtn: { padding: '12px 28px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' },
  cartLayout: { display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px', alignItems: 'start' },
  cartItems: { background: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  cartHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' },
  clearBtn: { background: 'rgba(239,68,68,0.08)', border: 'none', color: '#ef4444', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' },
  cartItem: { display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 0', borderBottom: '1px solid #f1f5f9' },
  itemImg: { width: '80px', height: '80px', objectFit: 'contain', borderRadius: '10px', background: '#f8fafc', padding: '8px', cursor: 'pointer', flexShrink: 0 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: '14px', fontWeight: '600', color: '#0f172a', marginBottom: '4px', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '300px' },
  itemPrice: { fontSize: '13px', color: '#64748b' },
  qtyControl: { display: 'flex', alignItems: 'center', border: '2px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' },
  qtyBtn: { padding: '6px 12px', background: '#f1f5f9', border: 'none', cursor: 'pointer', fontSize: '16px', fontWeight: '600' },
  qtyNum: { padding: '6px 14px', fontSize: '14px', fontWeight: '700' },
  itemTotal: { fontSize: '16px', fontWeight: '700', color: '#0f172a', minWidth: '80px', textAlign: 'right' },
  removeBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', padding: '4px', opacity: 0.6 },
  summary: { background: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', position: 'sticky', top: '80px' },
  summaryTitle: { fontSize: '18px', fontWeight: '700', color: '#0f172a', marginBottom: '20px' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#64748b', marginBottom: '12px' },
  freeShipping: { background: 'rgba(16,185,129,0.08)', color: '#10b981', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: '500', marginBottom: '12px' },
  divider: { borderTop: '1px solid #e2e8f0', margin: '16px 0' },
  totalRow: { display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '800', color: '#0f172a', marginBottom: '20px' },
  checkoutBtn: { width: '100%', padding: '14px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', marginBottom: '10px' },
  continueBtn: { width: '100%', padding: '12px', background: 'white', color: '#6366f1', border: '2px solid #6366f1', borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  toast: { position: 'fixed', bottom: '24px', right: '24px', background: '#0f172a', color: 'white', padding: '12px 20px', borderRadius: '12px', fontSize: '14px', fontWeight: '500', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', zIndex: 9999 },
};