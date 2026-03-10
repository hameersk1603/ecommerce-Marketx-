import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { updateProfile } from '../services/api';

export default function Profile() {
  const u = JSON.parse(localStorage.getItem('user') || '{}');
  const [form, setForm] = useState({ name: u.name || '', phone: u.phone || '', address: u.address || '' });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await updateProfile(u.id, form);
      const updated = { ...u, ...res.data, ...form };
      localStorage.setItem('user', JSON.stringify(updated));
      showToast('✅ Profile updated!');
    } catch (e) { showToast('❌ Failed to update'); }
    finally { setSaving(false); }
  };

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.container}>
        <h1 style={s.pageTitle}>👤 My Profile</h1>
        <div style={s.layout}>
          {/* Profile Card */}
          <div style={s.profileCard}>
            <div style={s.avatar}>{u.name?.charAt(0).toUpperCase()}</div>
            <div style={s.profileName}>{u.name}</div>
            <div style={s.profileEmail}>{u.email}</div>
            <div style={s.roleBadge}>{u.role === 'ADMIN' ? '⚙️ Admin' : '👤 Customer'}</div>
            <div style={s.profileStats}>
              <div style={s.stat}><div style={s.statNum}>0</div><div style={s.statLabel}>Orders</div></div>
              <div style={s.stat}><div style={s.statNum}>0</div><div style={s.statLabel}>Reviews</div></div>
              <div style={s.stat}><div style={s.statNum}>0</div><div style={s.statLabel}>Wishlist</div></div>
            </div>
          </div>

          {/* Edit Form */}
          <div style={s.formCard}>
            <h2 style={s.formTitle}>Edit Profile</h2>
            <div style={s.field}>
              <label style={s.label}>Full Name</label>
              <input style={s.input} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div style={s.field}>
              <label style={s.label}>Email Address</label>
              <input style={{ ...s.input, background: '#f1f5f9', color: '#94a3b8' }} value={u.email} disabled />
            </div>
            <div style={s.field}>
              <label style={s.label}>Phone Number</label>
              <input style={s.input} placeholder="9876543210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div style={s.field}>
              <label style={s.label}>Delivery Address</label>
              <textarea style={s.textarea} placeholder="Your default delivery address" value={form.address}
                onChange={e => setForm({ ...form, address: e.target.value })} rows={3} />
            </div>
            <button style={s.saveBtn} onClick={handleSave} disabled={saving}>
              {saving ? '⏳ Saving...' : '💾 Save Changes'}
            </button>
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
  pageTitle: { fontSize: '28px', fontWeight: '800', color: '#0f172a', marginBottom: '24px' },
  layout: { display: 'grid', gridTemplateColumns: '300px 1fr', gap: '24px', alignItems: 'start' },
  profileCard: { background: 'white', borderRadius: '20px', padding: '32px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  avatar: { width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: '800', margin: '0 auto 16px' },
  profileName: { fontSize: '20px', fontWeight: '700', color: '#0f172a', marginBottom: '4px' },
  profileEmail: { fontSize: '14px', color: '#64748b', marginBottom: '12px' },
  roleBadge: { display: 'inline-block', background: 'rgba(99,102,241,0.1)', color: '#6366f1', padding: '4px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: '600', marginBottom: '24px' },
  profileStats: { display: 'flex', justifyContent: 'space-around', borderTop: '1px solid #e2e8f0', paddingTop: '20px' },
  stat: { textAlign: 'center' },
  statNum: { fontSize: '22px', fontWeight: '800', color: '#6366f1' },
  statLabel: { fontSize: '12px', color: '#64748b', marginTop: '2px' },
  formCard: { background: 'white', borderRadius: '20px', padding: '32px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  formTitle: { fontSize: '18px', fontWeight: '700', color: '#0f172a', marginBottom: '24px' },
  field: { marginBottom: '20px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' },
  input: { width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', background: '#f8fafc' },
  textarea: { width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', resize: 'none', fontFamily: 'Inter, sans-serif', background: '#f8fafc' },
  saveBtn: { padding: '12px 28px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' },
  toast: { position: 'fixed', bottom: '24px', right: '24px', background: '#0f172a', color: 'white', padding: '12px 20px', borderRadius: '12px', fontSize: '14px', fontWeight: '500', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', zIndex: 9999 },
};