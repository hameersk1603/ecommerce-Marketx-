import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getCart, getWishlist } from '../services/api';

export default function Navbar({ onSearch }) {
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [wishCount, setWishCount] = useState(0);
  const [showMenu, setShowMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(u);
    if (u.id) {
      getCart(u.id).then(r => setCartCount(r.data.length)).catch(() => {});
      getWishlist(u.id).then(r => setWishCount(r.data.length)).catch(() => {});
    }
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/search?q=${search}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav style={s.nav}>
      <div style={s.container}>
        {/* Logo */}
        <Link to="/" style={s.logo}>
          <span style={s.logoIcon}>🛒</span>
          <span style={s.logoText}>Market<span style={s.logoX}>X</span></span>
        </Link>

        {/* Search */}
        <form style={s.searchForm} onSubmit={handleSearch}>
          <input style={s.searchInput} placeholder="Search products, brands..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <button style={s.searchBtn} type="submit">🔍</button>
        </form>

        {/* Actions */}
        <div style={s.actions}>
          <Link to="/wishlist" style={s.iconBtn}>
            ❤️ <span style={s.badge}>{wishCount}</span>
          </Link>
          <Link to="/cart" style={s.iconBtn}>
            🛒 <span style={s.badge}>{cartCount}</span>
          </Link>
          <Link to="/orders" style={s.iconBtn}>📦</Link>
          {user?.role === 'ADMIN' && (
            <Link to="/admin" style={s.adminBtn}>⚙️ Admin</Link>
          )}
          <div style={s.userMenu}>
            <div style={s.avatar} onClick={() => setShowMenu(!showMenu)}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            {showMenu && (
              <div style={s.dropdown}>
                <div style={s.dropdownHeader}>
                  <div style={s.dropName}>{user?.name}</div>
                  <div style={s.dropEmail}>{user?.email}</div>
                </div>
                <Link to="/profile" style={s.dropItem} onClick={() => setShowMenu(false)}>👤 Profile</Link>
                <Link to="/orders" style={s.dropItem} onClick={() => setShowMenu(false)}>📦 My Orders</Link>
                <Link to="/wishlist" style={s.dropItem} onClick={() => setShowMenu(false)}>❤️ Wishlist</Link>
                {user?.role === 'ADMIN' && (
                  <Link to="/admin" style={s.dropItem} onClick={() => setShowMenu(false)}>⚙️ Admin Panel</Link>
                )}
                <button style={s.logoutBtn} onClick={handleLogout}>🚪 Sign Out</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Categories */}
      <div style={s.categories}>
        <div style={s.catContainer}>
          {['smartphones', 'laptops', 'fragrances', 'skincare', 'groceries', 'furniture', 'tops', 'womens-dresses'].map(cat => (
            <Link key={cat} to={`/search?category=${cat}`} style={s.catLink}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

const s = {
  nav: { background: 'white', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', position: 'sticky', top: 0, zIndex: 100 },
  container: { maxWidth: '1280px', margin: '0 auto', padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '16px' },
  logo: { display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', flexShrink: 0 },
  logoIcon: { fontSize: '24px' },
  logoText: { fontSize: '22px', fontWeight: '800', color: '#0f172a' },
  logoX: { color: '#6366f1' },
  searchForm: { flex: 1, display: 'flex', maxWidth: '500px' },
  searchInput: { flex: 1, padding: '10px 16px', border: '2px solid #e2e8f0', borderRight: 'none', borderRadius: '10px 0 0 10px', fontSize: '14px', outline: 'none' },
  searchBtn: { padding: '10px 16px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', border: 'none', borderRadius: '0 10px 10px 0', cursor: 'pointer', fontSize: '16px' },
  actions: { display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 },
  iconBtn: { position: 'relative', padding: '8px 12px', background: '#f1f5f9', borderRadius: '8px', fontSize: '18px', textDecoration: 'none', display: 'flex', alignItems: 'center' },
  badge: { position: 'absolute', top: '-4px', right: '-4px', background: '#ef4444', color: 'white', fontSize: '10px', fontWeight: '700', width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  adminBtn: { padding: '8px 14px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', borderRadius: '8px', fontSize: '13px', fontWeight: '600', textDecoration: 'none' },
  userMenu: { position: 'relative' },
  avatar: { width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '14px', cursor: 'pointer' },
  dropdown: { position: 'absolute', right: 0, top: '44px', background: 'white', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)', border: '1px solid #e2e8f0', minWidth: '200px', overflow: 'hidden', zIndex: 200 },
  dropdownHeader: { padding: '16px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' },
  dropName: { fontWeight: '700', fontSize: '14px', color: '#0f172a' },
  dropEmail: { fontSize: '12px', color: '#64748b', marginTop: '2px' },
  dropItem: { display: 'block', padding: '12px 16px', fontSize: '14px', color: '#374151', textDecoration: 'none', transition: 'background 0.15s' },
  logoutBtn: { width: '100%', padding: '12px 16px', background: 'none', border: 'none', borderTop: '1px solid #e2e8f0', color: '#ef4444', fontSize: '14px', fontWeight: '500', cursor: 'pointer', textAlign: 'left' },
  categories: { borderTop: '1px solid #e2e8f0', background: 'white' },
  catContainer: { maxWidth: '1280px', margin: '0 auto', padding: '8px 24px', display: 'flex', gap: '4px', overflowX: 'auto' },
  catLink: { padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: '500', color: '#64748b', textDecoration: 'none', whiteSpace: 'nowrap', transition: 'all 0.2s' },
};