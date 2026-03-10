import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../services/api';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!form.email || !form.password) { setError('All fields required'); return; }
    setLoading(true); setError('');
    try {
      const res = await login(form);
      localStorage.setItem('user', JSON.stringify(res.data));
      navigate('/');
    } catch (e) {
      setError(e.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      <div style={s.left}>
        <div style={s.leftContent}>
          <div style={s.brandLogo}>🛒</div>
          <h1 style={s.brandName}>MarketX</h1>
          <p style={s.brandTagline}>Your ultimate shopping destination</p>
          <div style={s.features}>
            {['🚀 Fast Delivery', '🔒 Secure Payments', '⭐ Top Rated Products', '🎁 Exclusive Deals'].map((f, i) => (
              <div key={i} style={s.feature}>{f}</div>
            ))}
          </div>
        </div>
      </div>
      <div style={s.right}>
        <div style={s.formCard}>
          <div style={s.formHeader}>
            <h2 style={s.formTitle}>Welcome back! 👋</h2>
            <p style={s.formSub}>Sign in to continue shopping</p>
          </div>
          {error && <div style={s.error}>⚠️ {error}</div>}
          <div style={s.field}>
            <label style={s.label}>Email Address</label>
            <input style={s.input} type="email" placeholder="you@example.com"
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
          </div>
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input style={s.input} type="password" placeholder="••••••••"
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
          </div>
          <button style={s.btn} onClick={handleSubmit} disabled={loading}>
            {loading ? '⏳ Signing in...' : '🚀 Sign In'}
          </button>
          <p style={s.switchText}>
            Don't have an account? <Link to="/register" style={s.link}>Create one</Link>
          </p>
          <div style={s.divider}><span>or try demo</span></div>
          <div style={s.demoButtons}>
            <button style={s.demoBtn} onClick={() => setForm({ email: 'test@marketx.com', password: '123456' })}>
              👤 User Demo
            </button>
            <button style={s.demoBtn} onClick={() => setForm({ email: 'admin@marketx.com', password: '123456' })}>
              ⚙️ Admin Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { display: 'flex', minHeight: '100vh' },
  left: { flex: 1, background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px', '@media(max-width:768px)': { display: 'none' } },
  leftContent: { color: 'white', maxWidth: '400px' },
  brandLogo: { fontSize: '64px', marginBottom: '16px' },
  brandName: { fontSize: '48px', fontWeight: '800', marginBottom: '8px' },
  brandTagline: { fontSize: '18px', opacity: 0.9, marginBottom: '40px' },
  features: { display: 'flex', flexDirection: 'column', gap: '12px' },
  feature: { background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', padding: '12px 20px', borderRadius: '10px', fontSize: '15px', fontWeight: '500' },
  right: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px', background: '#f8fafc' },
  formCard: { background: 'white', borderRadius: '24px', padding: '40px', width: '100%', maxWidth: '420px', boxShadow: '0 20px 60px rgba(0,0,0,0.1)' },
  formHeader: { marginBottom: '28px' },
  formTitle: { fontSize: '28px', fontWeight: '800', color: '#0f172a', marginBottom: '8px' },
  formSub: { color: '#64748b', fontSize: '15px' },
  error: { background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', padding: '10px 14px', borderRadius: '10px', fontSize: '13px', marginBottom: '16px' },
  field: { marginBottom: '20px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' },
  input: { width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', transition: 'all 0.2s', background: '#f8fafc' },
  btn: { width: '100%', padding: '14px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', marginBottom: '16px', transition: 'all 0.2s' },
  switchText: { textAlign: 'center', color: '#64748b', fontSize: '14px', marginBottom: '20px' },
  link: { color: '#6366f1', fontWeight: '600' },
  divider: { textAlign: 'center', position: 'relative', marginBottom: '16px', color: '#94a3b8', fontSize: '13px' },
  demoButtons: { display: 'flex', gap: '10px' },
  demoBtn: { flex: 1, padding: '10px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' },
};