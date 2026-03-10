import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getCart, createOrder, clearCart, validateCoupon } from '../services/api';

export default function Checkout() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [toast, setToast] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', address: '', city: '', pincode: '', paymentMethod: 'COD' });
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const navigate = useNavigate();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    setForm(f => ({ ...f, name: u.name || '', phone: u.phone || '', address: u.address || '' }));
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const res = await getCart(user.id);
      setCart(res.data);
      if (res.data.length === 0) navigate('/cart');
    } catch (e) {}
    finally { setLoading(false); }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const handleCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError('');
    try {
      const res = await validateCoupon({ code: couponCode, orderAmount: subtotal });
      setCouponData(res.data);
      showToast('🎉 Coupon applied!');
    } catch (e) {
      setCouponError(e.response?.data?.error || 'Invalid coupon');
      setCouponData(null);
    }
  };

  const handlePlaceOrder = async () => {
    if (!form.name || !form.phone || !form.address || !form.city || !form.pincode) {
      showToast('⚠️ Please fill all fields'); return;
    }
    setPlacing(true);
    try {
      const items = cart.map(item => ({
        productId: item.productId,
        productName: item.productName,
        productImage: item.productImage,
        price: item.productPrice,
        quantity: item.quantity
      }));
      const address = `${form.name}, ${form.address}, ${form.city} - ${form.pincode}, Phone: ${form.phone}`;
await createOrder({ userId: user.id, items, address, paymentMethod: form.paymentMethod });await clearCart(user.id);
      showToast('🎉 Order placed successfully!');
      setTimeout(() => navigate('/orders'), 1500);
    } catch (e) {
      showToast('❌ Failed to place order');
    } finally { setPlacing(false); }
  };

  const subtotal = cart.reduce((sum, item) => sum + item.productPrice * item.quantity, 0);
  const shipping = subtotal > 500 ? 0 : 49;
  const discount = couponData ? couponData.discount : 0;
  const total = subtotal + shipping - discount;

  if (loading) return <div style={s.page}><Navbar /><div style={s.loading}><div style={s.spinner} /></div></div>;

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.container}>
        <h1 style={s.pageTitle}>⚡ Checkout</h1>
        <div style={s.layout}>
          {/* Left - Form */}
          <div style={s.formSection}>
            {/* Delivery Address */}
            <div style={s.card}>
              <h2 style={s.cardTitle}>📍 Delivery Address</h2>
              <div style={s.formGrid}>
                <div style={s.field}>
                  <label style={s.label}>Full Name *</label>
                  <input style={s.input} placeholder="John Doe"
                    value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div style={s.field}>
                  <label style={s.label}>Phone Number *</label>
                  <input style={s.input} placeholder="9876543210"
                    value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
              <div style={s.field}>
                <label style={s.label}>Address *</label>
                <textarea style={s.textarea} placeholder="House No, Street, Area"
                  value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} rows={2} />
              </div>
              <div style={s.formGrid}>
                <div style={s.field}>
                  <label style={s.label}>City *</label>
                  <input style={s.input} placeholder="Mumbai"
                    value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
                </div>
                <div style={s.field}>
                  <label style={s.label}>Pincode *</label>
                  <input style={s.input} placeholder="400001"
                    value={form.pincode} onChange={e => setForm({ ...form, pincode: e.target.value })} />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div style={s.card}>
              <h2 style={s.cardTitle}>💳 Payment Method</h2>
              <div style={s.paymentOptions}>
                {[
                  { value: 'COD', label: '💵 Cash on Delivery', desc: 'Pay when delivered' },
                  { value: 'UPI', label: '📱 UPI Payment', desc: 'GPay, PhonePe, Paytm' },
                  { value: 'CARD', label: '💳 Credit/Debit Card', desc: 'Visa, Mastercard' },
                  { value: 'NETBANKING', label: '🏦 Net Banking', desc: 'All major banks' },
                ].map(opt => (
                  <div key={opt.value}
                    style={{ ...s.payOption, ...(form.paymentMethod === opt.value ? s.payOptionActive : {}) }}
                    onClick={() => setForm({ ...form, paymentMethod: opt.value })}>
                    <div style={s.payRadio}>
                      {form.paymentMethod === opt.value && <div style={s.payRadioInner} />}
                    </div>
                    <div>
                      <div style={s.payLabel}>{opt.label}</div>
                      <div style={s.payDesc}>{opt.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Items */}
            <div style={s.card}>
              <h2 style={s.cardTitle}>📦 Order Items ({cart.length})</h2>
              {cart.map(item => (
                <div key={item.id} style={s.orderItem}>
                  <img src={item.productImage} alt={item.productName} style={s.orderItemImg}
                    onError={e => e.target.src='https://via.placeholder.com/60'} />
                  <div style={s.orderItemInfo}>
                    <div style={s.orderItemName}>{item.productName}</div>
                    <div style={s.orderItemQty}>Qty: {item.quantity}</div>
                  </div>
                  <div style={s.orderItemPrice}>₹{(item.productPrice * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right - Summary */}
          <div style={s.summarySection}>
            {/* Coupon */}
            <div style={s.card}>
              <h2 style={s.cardTitle}>🎟️ Apply Coupon</h2>
              <div style={s.couponRow}>
                <input style={s.couponInput} placeholder="Enter coupon code"
                  value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())} />
                <button style={s.couponBtn} onClick={handleCoupon}>Apply</button>
              </div>
              {couponError && <div style={s.couponError}>❌ {couponError}</div>}
              {couponData && <div style={s.couponSuccess}>✅ Saved ₹{couponData.discount?.toFixed(2)}!</div>}
            </div>

            {/* Price Summary */}
            <div style={s.card}>
              <h2 style={s.cardTitle}>💰 Price Details</h2>
              <div style={s.priceRow}><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
              <div style={s.priceRow}>
                <span>Shipping</span>
                <span style={{ color: shipping === 0 ? '#10b981' : '#0f172a' }}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
              </div>
              {discount > 0 && (
                <div style={s.priceRow}><span>Coupon Discount</span><span style={{ color: '#10b981' }}>-₹{discount.toFixed(2)}</span></div>
              )}
              <div style={s.divider} />
              <div style={s.totalRow}><span>Total Amount</span><span>₹{total.toFixed(2)}</span></div>
              {discount > 0 && (
                <div style={s.savingBadge}>🎉 You're saving ₹{discount.toFixed(2)} on this order!</div>
              )}
              <button style={s.placeOrderBtn} onClick={handlePlaceOrder} disabled={placing}>
                {placing ? '⏳ Placing Order...' : `🎉 Place Order • ₹${total.toFixed(2)}`}
              </button>
              <div style={s.secureText}>🔒 100% Secure & Safe Payments</div>
            </div>
          </div>
        </div>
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
  layout: { display: 'grid', gridTemplateColumns: '1fr 380px', gap: '24px', alignItems: 'start' },
  formSection: { display: 'flex', flexDirection: 'column', gap: '20px' },
  summarySection: { display: 'flex', flexDirection: 'column', gap: '20px', position: 'sticky', top: '80px' },
  card: { background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: '16px', fontWeight: '700', color: '#0f172a', marginBottom: '20px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  field: { marginBottom: '16px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' },
  input: { width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', background: '#f8fafc' },
  textarea: { width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', resize: 'none', fontFamily: 'Inter, sans-serif', background: '#f8fafc' },
  paymentOptions: { display: 'flex', flexDirection: 'column', gap: '10px' },
  payOption: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.2s' },
  payOptionActive: { border: '2px solid #6366f1', background: 'rgba(99,102,241,0.04)' },
  payRadio: { width: '20px', height: '20px', borderRadius: '50%', border: '2px solid #6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  payRadioInner: { width: '10px', height: '10px', borderRadius: '50%', background: '#6366f1' },
  payLabel: { fontSize: '14px', fontWeight: '600', color: '#0f172a' },
  payDesc: { fontSize: '12px', color: '#64748b' },
  orderItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid #f1f5f9' },
  orderItemImg: { width: '56px', height: '56px', objectFit: 'contain', borderRadius: '8px', background: '#f8fafc', padding: '4px' },
  orderItemInfo: { flex: 1 },
  orderItemName: { fontSize: '13px', fontWeight: '600', color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' },
  orderItemQty: { fontSize: '12px', color: '#64748b', marginTop: '2px' },
  orderItemPrice: { fontSize: '14px', fontWeight: '700', color: '#0f172a' },
  couponRow: { display: 'flex', gap: '10px' },
  couponInput: { flex: 1, padding: '10px 14px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', fontFamily: 'Inter, sans-serif' },
  couponBtn: { padding: '10px 20px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '600', cursor: 'pointer' },
  couponError: { marginTop: '8px', fontSize: '13px', color: '#ef4444' },
  couponSuccess: { marginTop: '8px', fontSize: '13px', color: '#10b981', fontWeight: '600' },
  priceRow: { display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#64748b', marginBottom: '12px' },
  divider: { borderTop: '1px solid #e2e8f0', margin: '16px 0' },
  totalRow: { display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '800', color: '#0f172a', marginBottom: '16px' },
  savingBadge: { background: 'rgba(16,185,129,0.08)', color: '#10b981', padding: '8px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: '500', marginBottom: '16px', textAlign: 'center' },
  placeOrderBtn: { width: '100%', padding: '15px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', marginBottom: '12px' },
  secureText: { textAlign: 'center', fontSize: '12px', color: '#94a3b8' },
  toast: { position: 'fixed', bottom: '24px', right: '24px', background: '#0f172a', color: 'white', padding: '12px 20px', borderRadius: '12px', fontSize: '14px', fontWeight: '500', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', zIndex: 9999 },
};