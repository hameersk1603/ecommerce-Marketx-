import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getUserOrders } from '../services/api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeOrder, setActiveOrder] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') ||'null'|| '{}');
  const navigate = useNavigate();

  useEffect(() => {
  if (!user.id) { setLoading(false); return; }
  loadOrders();
}, []);

  const loadOrders = async () => {
    try {
      const res = await getUserOrders(user.id);
setOrders(Array.isArray(res.data) ? res.data : []);
    } catch (e) {}
    finally { setLoading(false); }
  };

  const statusColor = (status) => {
    const colors = { PENDING: '#f59e0b', CONFIRMED: '#6366f1', SHIPPED: '#3b82f6', DELIVERED: '#10b981', CANCELLED: '#ef4444' };
    return colors[status] || '#64748b';
  };

  const statusIcon = (status) => {
    const icons = { PENDING: '⏳', CONFIRMED: '✅', SHIPPED: '🚚', DELIVERED: '📦', CANCELLED: '❌' };
    return icons[status] || '📋';
  };

  if (loading) return <div style={s.page}><Navbar /><div style={s.loading}><div style={s.spinner} /></div></div>;

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.container}>
        <h1 style={s.pageTitle}>📦 My Orders</h1>

        {orders.length === 0 ? (
          <div style={s.empty}>
            <div style={s.emptyIcon}>📦</div>
            <h2 style={s.emptyTitle}>No orders yet</h2>
            <p style={s.emptySub}>Start shopping to see your orders here!</p>
            <button style={s.shopBtn} onClick={() => navigate('/')}>🛍️ Shop Now</button>
          </div>
        ) : (
          <div style={s.ordersList}>
            {orders.map(order => (
              <div key={order.id} style={s.orderCard}>
                <div style={s.orderHeader} onClick={() => setActiveOrder(activeOrder === order.id ? null : order.id)}>
                  <div style={s.orderLeft}>
                    <div style={s.orderId}>Order #{order.id}</div>
                    <div style={s.orderDate}>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                  </div>
                  <div style={s.orderMiddle}>
                    <div style={{ ...s.statusBadge, background: `${statusColor(order.status)}15`, color: statusColor(order.status) }}>
                      {statusIcon(order.status)} {order.status}
                    </div>
                  </div>
                  <div style={s.orderRight}>
                    <div style={s.orderTotal}>₹{order.totalAmount?.toFixed(2)}</div>
                    <div style={s.orderItems}>{order.items?.length} items</div>
                  </div>
                  <div style={s.expandIcon}>{activeOrder === order.id ? '▲' : '▼'}</div>
                </div>

                {activeOrder === order.id && (
                  <div style={s.orderDetails}>
                    {/* Progress */}
                    <div style={s.progressSection}>
                      {['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'].map((step, i) => {
                        const steps = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];
                        const currentIdx = steps.indexOf(order.status);
                        const stepIdx = steps.indexOf(step);
                        const isDone = stepIdx <= currentIdx && order.status !== 'CANCELLED';
                        return (
                          <div key={step} style={s.progressStep}>
                            <div style={{ ...s.progressDot, background: isDone ? '#6366f1' : '#e2e8f0', border: isDone ? '2px solid #6366f1' : '2px solid #e2e8f0' }}>
                              {isDone && <span style={{ color: 'white', fontSize: '10px' }}>✓</span>}
                            </div>
                            <div style={{ ...s.progressLabel, color: isDone ? '#6366f1' : '#94a3b8' }}>{step}</div>
                            {i < 3 && <div style={{ ...s.progressLine, background: stepIdx < currentIdx && order.status !== 'CANCELLED' ? '#6366f1' : '#e2e8f0' }} />}
                          </div>
                        );
                      })}
                    </div>

                    {/* Items */}
                    <div style={s.itemsSection}>
                      <h3 style={s.itemsTitle}>Items Ordered</h3>
                      {order.items?.map((item, i) => (
                        <div key={i} style={s.orderItem}>
                          <img src={item.productImage} alt={item.productName} style={s.itemImg}
                            onError={e => e.target.src='https://via.placeholder.com/60'} />
                          <div style={s.itemInfo}>
                            <div style={s.itemName}>{item.productName}</div>
                            <div style={s.itemQty}>Qty: {item.quantity} × ₹{item.price?.toFixed(2)}</div>
                          </div>
                          <div style={s.itemTotal}>₹{(item.price * item.quantity).toFixed(2)}</div>
                        </div>
                      ))}
                    </div>

                    {/* Order Info */}
                    <div style={s.orderInfo}>
                      <div style={s.infoRow}>
                        <span style={s.infoLabel}>📍 Delivery Address:</span>
                        <span style={s.infoValue}>{order.shippingAddress}</span>
                      </div>
                      <div style={s.infoRow}>
                        <span style={s.infoLabel}>💳 Payment:</span>
                        <span style={s.infoValue}>{order.paymentMethod}</span>
                      </div>
                      <div style={s.infoRow}>
                        <span style={s.infoLabel}>💰 Total:</span>
                        <span style={{ ...s.infoValue, fontWeight: '700', color: '#0f172a' }}>₹{order.totalAmount?.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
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
  ordersList: { display: 'flex', flexDirection: 'column', gap: '16px' },
  orderCard: { background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' },
  orderHeader: { display: 'flex', alignItems: 'center', gap: '16px', padding: '20px 24px', cursor: 'pointer' },
  orderLeft: { flex: 1 },
  orderId: { fontSize: '15px', fontWeight: '700', color: '#0f172a' },
  orderDate: { fontSize: '13px', color: '#64748b', marginTop: '2px' },
  orderMiddle: { flex: 1 },
  statusBadge: { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' },
  orderRight: { textAlign: 'right' },
  orderTotal: { fontSize: '17px', fontWeight: '700', color: '#0f172a' },
  orderItems: { fontSize: '12px', color: '#64748b', marginTop: '2px' },
  expandIcon: { color: '#94a3b8', fontSize: '12px' },
  orderDetails: { borderTop: '1px solid #e2e8f0', padding: '24px' },
  progressSection: { display: 'flex', alignItems: 'flex-start', marginBottom: '28px', position: 'relative' },
  progressStep: { display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, position: 'relative' },
  progressDot: { width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  progressLabel: { fontSize: '11px', fontWeight: '600', marginTop: '6px', textAlign: 'center' },
  progressLine: { position: 'absolute', top: '14px', left: '50%', width: '100%', height: '2px', zIndex: 0 },
  itemsSection: { marginBottom: '20px' },
  itemsTitle: { fontSize: '14px', fontWeight: '700', color: '#0f172a', marginBottom: '12px' },
  orderItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid #f1f5f9' },
  itemImg: { width: '56px', height: '56px', objectFit: 'contain', borderRadius: '8px', background: '#f8fafc', padding: '4px' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: '13px', fontWeight: '600', color: '#0f172a' },
  itemQty: { fontSize: '12px', color: '#64748b', marginTop: '2px' },
  itemTotal: { fontSize: '14px', fontWeight: '700', color: '#0f172a' },
  orderInfo: { background: '#f8fafc', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' },
  infoRow: { display: 'flex', gap: '12px', fontSize: '13px' },
  infoLabel: { color: '#64748b', fontWeight: '600', flexShrink: 0 },
  infoValue: { color: '#374151' },
};