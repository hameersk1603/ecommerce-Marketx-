import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/api';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password) { setError('All fields required'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true); setError('');
    try {
      const res = await register({ name: form.name, email: form.email, password: form.password });
      localStorage.setItem('user', JSON.stringify(res.data));
      navigate('/');
    } catch (e) {
      setError(e.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      <div style={s.left}>
        <div style={s.leftContent}>
          <div style={s.brandLogo}>🛒</div>
          <h1 style={s.brandName}>MarketX</h1>
          <p style={s.brandTagline}>Join millions of happy shoppers</p>
          <div style={s.stats}>
            {[['10M+', 'Happy Customers'], ['500K+', 'Products'], ['99%', 'Satisfaction'], ['24/7', 'Support']].map(([val, label], i) => (
              <div key={i} style={s.stat}>
                <div style={s.statVal}>{val}</div>
                <div style={s.statLabel}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={s.right}>
        <div style={s.formCard}>
          <div style={s.formHeader}>
            <h2 style={s.formTitle}>Create Account 🎉</h2>
            <p style={s.formSub}>Start shopping in minutes</p>
          </div>
          {error && <div style={s.error}>⚠️ {error}</div>}
          <div style={s.field}>
            <label style={s.label}>Full Name</label>
            <input style={s.input} placeholder="John Doe"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div style={s.field}>
            <label style={s.label}>Email Address</label>
            <input style={s.input} type="email" placeholder="you@example.com"
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input style={s.input} type="password" placeholder="Min 6 characters"
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          </div>
          <div style={s.field}>
            <label style={s.label}>Confirm Password</label>
            <input style={s.input} type="password" placeholder="Repeat password"
              value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
          </div>
          <button style={s.btn} onClick={handleSubmit} disabled={loading}>
            {loading ? '⏳ Creating...' : '🎉 Create Account'}
          </button>
          <p style={s.switchText}>
            Already have an account? <Link to="/login" style={s.link}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { display: 'flex', minHeight: '100vh' },
  left: { flex: 1, background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 50%, #ec4899 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' },
  leftContent: { color: 'white', maxWidth: '400px' },
  brandLogo: { fontSize: '64px', marginBottom: '16px' },
  brandName: { fontSize: '48px', fontWeight: '800', marginBottom: '8px' },
  brandTagline: { fontSize: '18px', opacity: 0.9, marginBottom: '40px' },
  stats: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  stat: { background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', padding: '16px', borderRadius: '12px', textAlign: 'center' },
  statVal: { fontSize: '24px', fontWeight: '800' },
  statLabel: { fontSize: '12px', opacity: 0.9, marginTop: '4px' },
  right: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px', background: '#f8fafc' },
  formCard: { background: 'white', borderRadius: '24px', padding: '40px', width: '100%', maxWidth: '420px', boxShadow: '0 20px 60px rgba(0,0,0,0.1)' },
  formHeader: { marginBottom: '28px' },
  formTitle: { fontSize: '28px', fontWeight: '800', color: '#0f172a', marginBottom: '8px' },
  formSub: { color: '#64748b', fontSize: '15px' },
  error: { background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', padding: '10px 14px', borderRadius: '10px', fontSize: '13px', marginBottom: '16px' },
  field: { marginBottom: '18px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' },
  input: { width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', background: '#f8fafc' },
  btn: { width: '100%', padding: '14px', background: 'linear-gradient(135deg, #f59e0b, #ef4444)', color: 'white', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', marginBottom: '16px' },
  switchText: { textAlign: 'center', color: '#64748b', fontSize: '14px' },
  link: { color: '#6366f1', fontWeight: '600' },
};