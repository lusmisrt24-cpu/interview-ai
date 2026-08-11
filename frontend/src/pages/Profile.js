import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const inp = { width:'100%', padding:'10px 12px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:14, outline:'none', marginBottom:14, fontFamily:'inherit' };
const lbl = { display:'block', fontSize:13, fontWeight:500, color:'#4a5568', marginBottom:5 };
const roles = ['Software Engineer','Java Developer','Web Developer','Data Analyst','ML Engineer','DevOps Engineer'];

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const [form, setForm] = useState({ name:user?.name||'', college:user?.college||'', target_role:user?.target_role||'', grad_year:user?.grad_year||'' });
  const [saving, setSaving] = useState(false);
  const set = k => e => setForm({...form, [k]:e.target.value});

  const save = async () => {
    setSaving(true);
    try { await updateUser({ ...form, grad_year: form.grad_year ? parseInt(form.grad_year) : null }); toast.success('Profile updated!'); }
    catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  const initials = user?.name?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() || 'U';

  return (
    <div style={{ maxWidth:640 }}>
      <h1 style={{ fontSize:24, fontWeight:700, marginBottom:24 }}>Profile</h1>
      <div style={{ background:'#fff', borderRadius:12, padding:28, boxShadow:'0 1px 4px rgba(0,0,0,0.06)', marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:24 }}>
          <div style={{ width:64, height:64, borderRadius:'50%', background:'#3b5bdb', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:700 }}>{initials}</div>
          <div>
            <div style={{ fontSize:18, fontWeight:600 }}>{user?.name}</div>
            <div style={{ fontSize:13, color:'#718096' }}>{user?.email}</div>
          </div>
        </div>
        <label style={lbl}>Full Name</label>
        <input style={inp} value={form.name} onChange={set('name')} />
        <label style={lbl}>College / University</label>
        <input style={inp} value={form.college} onChange={set('college')} placeholder="IIT Bombay" />
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          <div>
            <label style={lbl}>Target Role</label>
            <select style={inp} value={form.target_role} onChange={set('target_role')}>
              {roles.map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label style={lbl}>Graduation Year</label>
            <input style={inp} type="number" value={form.grad_year} onChange={set('grad_year')} placeholder="2027" />
          </div>
        </div>
        <button onClick={save} disabled={saving} style={{ padding:'11px 28px', background:'#3b5bdb', color:'#fff', border:'none', borderRadius:8, fontSize:14, fontWeight:600, cursor:'pointer' }}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
      <div style={{ background:'#fff', borderRadius:12, padding:20, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
        <h3 style={{ fontSize:14, fontWeight:600, marginBottom:12, color:'#e53e3e' }}>Account</h3>
        <button onClick={logout} style={{ padding:'10px 20px', background:'#fff5f5', color:'#e53e3e', border:'1px solid #feb2b2', borderRadius:8, fontSize:13, fontWeight:500, cursor:'pointer' }}>
          Sign out
        </button>
      </div>
    </div>
  );
}
