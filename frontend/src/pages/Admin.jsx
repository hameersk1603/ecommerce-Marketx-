import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getAdminStats, getAllOrders, updateOrderStatus, getProducts, createProduct, deleteProduct, syncDummyJson, syncFakeStore, getAllCoupons, createCoupon, deleteCoupon, getAllUsers, deleteUser } from '../services/api';

export default function Admin() {
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showAddCoupon, setShowAddCoupon] = useState(false);
  const [syncing, setSyncing] = useState('');
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', originalPrice: '', category: '', brand: '', image: '', stock: '', featured: false });
  const [newCoupon, setNewCoupon] = useState({ code: '', discountPercent: '', discountAmount: '', minOrderAmount: '', maxUses: 100 });

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    try {
      const [statsRes, ordersRes, productsRes, usersRes, couponsRes] = await Promise.all([
        getAdminStats(), getAllOrders(), getProducts(), getAllUsers(), getAllCoupons()
      ]);
      setStats(statsRes.data);
      setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
setProducts(Array.isArray(productsRes.data) ? productsRes.data : []);
setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
setCoupons(Array.isArray(couponsRes.data) ? couponsRes.data : []);
    } catch (e) {}
    finally { setLoading(false); }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      showToast('✅ Status updated!');
    } catch (e) { showToast('❌ Failed'); }
  };

  const handleAddProduct = async () => {
    try {
      await createProduct({ ...newProduct, price: parseFloat(newProduct.price), originalPrice: parseFloat(newProduct.originalPrice), stock: parseInt(newProduct.stock) });
      showToast('✅ Product added!');
      setShowAddProduct(false);
      setNewProduct({ name: '', description: '', price: '', originalPrice: '', category: '', brand: '', image: '', stock: '', featured: false });
      loadAll();
    } catch (e) { showToast('❌ Failed'); }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await deleteProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
      showToast('🗑️ Product deleted');
    } catch (e) { showToast('❌ Failed'); }
  };

  const handleSync = async (type) => {
    setSyncing(type);
    try {
      if (type === 'dummyjson') await syncDummyJson();
      else await syncFakeStore();
      showToast(`✅ Synced ${type}!`);
      loadAll();
    } catch (e) { showToast('❌ Sync failed'); }
    finally { setSyncing(''); }
  };

  const handleAddCoupon = async () => {
    try {
      await createCoupon({ ...newCoupon, discountPercent: newCoupon.discountPercent ? parseFloat(newCoupon.discountPercent) : null, discountAmount: newCoupon.discountAmount ? parseFloat(newCoupon.discountAmount) : null, minOrderAmount: parseFloat(newCoupon.minOrderAmount) || 0, maxUses: parseInt(newCoupon.maxUses) || 100 });
      showToast('✅ Coupon created!');
      setShowAddCoupon(false);
      loadAll();
    } catch (e) { showToast(e.response?.data?.error || '❌ Failed'); }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await deleteUser(id);
      setUsers(prev => prev.filter(u => u.id !== id));
      showToast('🗑️ User deleted');
    } catch (e) { showToast('❌ Failed'); }
  };

  const statusColor = (status) => {
    const c = { PENDING: '#f59e0b', CONFIRMED: '#6366f1', SHIPPED: '#3b82f6', DELIVERED: '#10b981', CANCELLED: '#ef4444' };
    return c[status] || '#64748b';
  };

  const TABS = [
    { id: 'dashboard', label: '📊 Dashboard' },
    { id: 'orders', label: '📦 Orders' },
    { id: 'products', label: '🛍️ Products' },
    { id: 'users', label: '👥 Users' },
    { id: 'coupons', label: '🎟️ Coupons' },
  ];

  if (loading) return <div style={s.page}><Navbar /><div style={s.loading}><div style={s.spinner} /></div></div>;

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.container}>
        <h1 style={s.pageTitle}>⚙️ Admin Panel</h1>

        {/* Tabs */}
        <div style={s.tabs}>
          {TABS.map(t => (
            <button key={t.id} style={{ ...s.tab, ...(tab === t.id ? s.tabActive : {}) }} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Dashboard */}
        {tab === 'dashboard' && stats && (
          <div>
            <div style={s.statsGrid}>
              {[
                { label: 'Total Users', value: stats.totalUsers, icon: '👥', color: '#6366f1' },
                { label: 'Total Products', value: stats.totalProducts, icon: '📦', color: '#f59e0b' },
                { label: 'Total Orders', value: stats.totalOrders, icon: '🛒', color: '#10b981' },
                { label: 'Revenue', value: `₹${stats.totalRevenue?.toFixed(0)}`, icon: '💰', color: '#ef4444' },
                { label: 'Pending Orders', value: stats.pendingOrders, icon: '⏳', color: '#f59e0b' },
                { label: 'Delivered', value: stats.deliveredOrders, icon: '✅', color: '#10b981' },
              ].map((stat, i) => (
                <div key={i} style={s.statCard}>
                  <div style={{ ...s.statIcon, background: `${stat.color}15`, color: stat.color }}>{stat.icon}</div>
                  <div style={s.statValue}>{stat.value}</div>
                  <div style={s.statLabel}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Orders */}
        {tab === 'orders' && (
          <div style={s.tableCard}>
            <table style={s.table}>
              <thead>
                <tr style={s.tableHead}>
                  <th style={s.th}>Order ID</th>
                  <th style={s.th}>Customer</th>
                  <th style={s.th}>Amount</th>
                  <th style={s.th}>Payment</th>
                  <th style={s.th}>Status</th>
                  <th style={s.th}>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id} style={s.tableRow}>
                    <td style={s.td}>#{order.id}</td>
                    <td style={s.td}>{order.user?.name}</td>
                    <td style={s.td}>₹{order.totalAmount?.toFixed(2)}</td>
                    <td style={s.td}>{order.paymentMethod}</td>
                    <td style={s.td}>
                      <span style={{ ...s.badge, background: `${statusColor(order.status)}15`, color: statusColor(order.status) }}>
                        {order.status}
                      </span>
                    </td>
                    <td style={s.td}>
                      <select style={s.select} value={order.status}
                        onChange={e => handleStatusUpdate(order.id, e.target.value)}>
                        {['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Products */}
        {tab === 'products' && (
          <div>
            <div style={s.actionBar}>
              <button style={s.addBtn} onClick={() => setShowAddProduct(!showAddProduct)}>+ Add Product</button>
              <button style={s.syncBtn} onClick={() => handleSync('dummyjson')} disabled={syncing === 'dummyjson'}>
                {syncing === 'dummyjson' ? '⏳ Syncing...' : '🔄 Sync DummyJSON'}
              </button>
              <button style={s.syncBtn} onClick={() => handleSync('fakestore')} disabled={syncing === 'fakestore'}>
                {syncing === 'fakestore' ? '⏳ Syncing...' : '🔄 Sync FakeStore'}
              </button>
            </div>

            {showAddProduct && (
              <div style={s.addForm}>
                <h3 style={s.addFormTitle}>Add New Product</h3>
                <div style={s.addFormGrid}>
                  {[
                    { key: 'name', placeholder: 'Product Name' },
                    { key: 'price', placeholder: 'Price' },
                    { key: 'originalPrice', placeholder: 'Original Price' },
                    { key: 'category', placeholder: 'Category' },
                    { key: 'brand', placeholder: 'Brand' },
                    { key: 'stock', placeholder: 'Stock' },
                  ].map(f => (
                    <input key={f.key} style={s.addInput} placeholder={f.placeholder}
                      value={newProduct[f.key]} onChange={e => setNewProduct({ ...newProduct, [f.key]: e.target.value })} />
                  ))}
                </div>
                <input style={{ ...s.addInput, width: '100%', marginBottom: '10px' }} placeholder="Image URL"
                  value={newProduct.image} onChange={e => setNewProduct({ ...newProduct, image: e.target.value })} />
                <textarea style={{ ...s.addInput, width: '100%', height: '80px', resize: 'none' }} placeholder="Description"
                  value={newProduct.description} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })} />
                <div style={s.addFormActions}>
                  <label style={s.checkLabel}>
                    <input type="checkbox" checked={newProduct.featured} onChange={e => setNewProduct({ ...newProduct, featured: e.target.checked })} />
                    Featured Product
                  </label>
                  <button style={s.addBtn} onClick={handleAddProduct}>✅ Add Product</button>
                  <button style={s.cancelBtn} onClick={() => setShowAddProduct(false)}>Cancel</button>
                </div>
              </div>
            )}

            <div style={s.tableCard}>
              <table style={s.table}>
                <thead>
                  <tr style={s.tableHead}>
                    <th style={s.th}>Image</th>
                    <th style={s.th}>Name</th>
                    <th style={s.th}>Category</th>
                    <th style={s.th}>Price</th>
                    <th style={s.th}>Stock</th>
                    <th style={s.th}>Source</th>
                    <th style={s.th}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} style={s.tableRow}>
                      <td style={s.td}><img src={p.image} alt={p.name} style={s.productThumb} onError={e => e.target.src='https://via.placeholder.com/40'} /></td>
                      <td style={s.td}><div style={s.productName}>{p.name}</div></td>
                      <td style={s.td}>{p.category}</td>
                      <td style={s.td}>₹{p.price?.toFixed(2)}</td>
                      <td style={s.td}>{p.stock}</td>
                      <td style={s.td}><span style={s.sourceBadge}>{p.source}</span></td>
                      <td style={s.td}>
                        <button style={s.deleteBtn} onClick={() => handleDeleteProduct(p.id)}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users */}
        {tab === 'users' && (
          <div style={s.tableCard}>
            <table style={s.table}>
              <thead>
                <tr style={s.tableHead}>
                  <th style={s.th}>ID</th>
                  <th style={s.th}>Name</th>
                  <th style={s.th}>Email</th>
                  <th style={s.th}>Role</th>
                  <th style={s.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={s.tableRow}>
                    <td style={s.td}>#{u.id}</td>
                    <td style={s.td}>{u.name}</td>
                    <td style={s.td}>{u.email}</td>
                    <td style={s.td}>
                      <span style={{ ...s.badge, background: u.role === 'ADMIN' ? 'rgba(99,102,241,0.1)' : 'rgba(16,185,129,0.1)', color: u.role === 'ADMIN' ? '#6366f1' : '#10b981' }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={s.td}>
                      <button style={s.deleteBtn} onClick={() => handleDeleteUser(u.id)}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Coupons */}
        {tab === 'coupons' && (
          <div>
            <div style={s.actionBar}>
              <button style={s.addBtn} onClick={() => setShowAddCoupon(!showAddCoupon)}>+ Add Coupon</button>
            </div>
            {showAddCoupon && (
              <div style={s.addForm}>
                <h3 style={s.addFormTitle}>Create New Coupon</h3>
                <div style={s.addFormGrid}>
                  <input style={s.addInput} placeholder="Coupon Code (e.g. SAVE20)"
                    value={newCoupon.code} onChange={e => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} />
                  <input style={s.addInput} placeholder="Discount % (e.g. 20)"
                    value={newCoupon.discountPercent} onChange={e => setNewCoupon({ ...newCoupon, discountPercent: e.target.value })} />
                  <input style={s.addInput} placeholder="Or Fixed Amount (e.g. 50)"
                    value={newCoupon.discountAmount} onChange={e => setNewCoupon({ ...newCoupon, discountAmount: e.target.value })} />
                  <input style={s.addInput} placeholder="Min Order Amount"
                    value={newCoupon.minOrderAmount} onChange={e => setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })} />
                  <input style={s.addInput} placeholder="Max Uses (default 100)"
                    value={newCoupon.maxUses} onChange={e => setNewCoupon({ ...newCoupon, maxUses: e.target.value })} />
                </div>
                <div style={s.addFormActions}>
                  <button style={s.addBtn} onClick={handleAddCoupon}>✅ Create Coupon</button>
                  <button style={s.cancelBtn} onClick={() => setShowAddCoupon(false)}>Cancel</button>
                </div>
              </div>
            )}
            <div style={s.tableCard}>
              <table style={s.table}>
                <thead>
                  <tr style={s.tableHead}>
                    <th style={s.th}>Code</th>
                    <th style={s.th}>Discount</th>
                    <th style={s.th}>Min Order</th>
                    <th style={s.th}>Used/Max</th>
                    <th style={s.th}>Status</th>
                    <th style={s.th}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map(c => (
                    <tr key={c.id} style={s.tableRow}>
                      <td style={s.td}><strong>{c.code}</strong></td>
                      <td style={s.td}>{c.discountPercent ? `${c.discountPercent}%` : `₹${c.discountAmount}`}</td>
                      <td style={s.td}>₹{c.minOrderAmount}</td>
                      <td style={s.td}>{c.usedCount}/{c.maxUses}</td>
                      <td style={s.td}>
                        <span style={{ ...s.badge, background: c.active ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: c.active ? '#10b981' : '#ef4444' }}>
                          {c.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={s.td}>
                        <button style={s.deleteBtn} onClick={async () => { await deleteCoupon(c.id); setCoupons(prev => prev.filter(x => x.id !== c.id)); }}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
  pageTitle: { fontSize: '28px', fontWeight: '800', color: '#0f172a', marginBottom: '24px' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' },
  tab: { padding: '10px 20px', background: 'white', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', fontWeight: '500', cursor: 'pointer', color: '#64748b' },
  tabActive: { background: 'linear-gradient(135deg, #6366f1, #4f46e5)', border: '2px solid transparent', color: 'white' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' },
  statCard: { background: 'white', borderRadius: '16px', padding: '24px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  statIcon: { width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', margin: '0 auto 12px' },
  statValue: { fontSize: '28px', fontWeight: '800', color: '#0f172a', marginBottom: '4px' },
  statLabel: { fontSize: '13px', color: '#64748b' },
  tableCard: { background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHead: { background: '#f8fafc' },
  th: { padding: '14px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #e2e8f0' },
  tableRow: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '14px 16px', fontSize: '14px', color: '#374151' },
  badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  select: { padding: '6px 10px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', outline: 'none', cursor: 'pointer' },
  actionBar: { display: 'flex', gap: '10px', marginBottom: '16px' },
  addBtn: { padding: '10px 20px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  syncBtn: { padding: '10px 20px', background: 'white', border: '2px solid #6366f1', color: '#6366f1', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  cancelBtn: { padding: '10px 20px', background: 'white', border: '2px solid #e2e8f0', color: '#64748b', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  addForm: { background: 'white', borderRadius: '16px', padding: '24px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  addFormTitle: { fontSize: '16px', fontWeight: '700', color: '#0f172a', marginBottom: '16px' },
  addFormGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '12px' },
  addInput: { padding: '10px 14px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', fontFamily: 'Inter, sans-serif' },
  addFormActions: { display: 'flex', gap: '10px', alignItems: 'center', marginTop: '12px' },
  checkLabel: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' },
  productThumb: { width: '40px', height: '40px', objectFit: 'contain', borderRadius: '8px', background: '#f8fafc' },
  productName: { maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  sourceBadge: { padding: '3px 8px', background: '#f1f5f9', borderRadius: '6px', fontSize: '12px', color: '#64748b' },
  deleteBtn: { background: 'rgba(239,68,68,0.08)', border: 'none', color: '#ef4444', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
  toast: { position: 'fixed', bottom: '24px', right: '24px', background: '#0f172a', color: 'white', padding: '12px 20px', borderRadius: '12px', fontSize: '14px', fontWeight: '500', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', zIndex: 9999 },
};
