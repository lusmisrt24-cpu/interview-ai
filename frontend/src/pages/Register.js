import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const inp = { width:'100%', padding:'10px 14px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:14, outline:'none', marginBottom:14 };
const lbl = { display:'block', fontSize:13, fontWeight:500, color:'#4a5568', marginBottom:5 };

export default function Register() {
  const [form, setForm] = useState({ name:'', email:'', password:'', college:'', target_role:'Software Engineer', grad_year:'' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const nav = useNavigate();
  const set = k => e => setForm({...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error('Name, email and password are required'); return; }
    setLoading(true);
    try {
      await register({ ...form, grad_year: form.grad_year ? parseInt(form.grad_year) : null });
      toast.success('Account created!');
      nav('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  const roles = ['Software Engineer','Java Developer','Web Developer','Data Analyst','ML Engineer','DevOps Engineer'];

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#f5f6fa', padding:20 }}>
      <div style={{ background:'#fff', borderRadius:16, padding:40, width:'100%', maxWidth:460, boxShadow:'0 4px 24px rgba(0,0,0,0.08)' }}>
        <div style={{ textAlign:'center', marginBottom:24 }}>
          <div style={{ fontSize:36 }}>🧠</div>
          <div style={{ fontSize:22, fontWeight:700 }}>Create account</div>
          <div style={{ fontSize:13, color:'#718096', marginTop:4 }}>Start your interview prep journey</div>
        </div>
        <form onSubmit={submit}>
          <label style={lbl}>Full name *</label>
          <input style={inp} placeholder="Arjun Kumar" value={form.name} onChange={set('name')} />
          <label style={lbl}>Email *</label>
          <input style={inp} type="email" placeholder="arjun@example.com" value={form.email} onChange={set('email')} />
          <label style={lbl}>Password *</label>
          <input style={inp} type="password" placeholder="Min 6 characters" value={form.password} onChange={set('password')} />
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div>
              <label style={lbl}>College</label>
              <input style={inp} placeholder="IIT Patna" value={form.college} onChange={set('college')} />
            </div>
            <div>
              <label style={lbl}>Grad Year</label>
              <input style={inp} type="number" placeholder="2027" value={form.grad_year} onChange={set('grad_year')} />
            </div>
          </div>
          <label style={lbl}>Target Role</label>
          <select style={inp} value={form.target_role} onChange={set('target_role')}>
            {roles.map(r => <option key={r}>{r}</option>)}
          </select>
          <button style={{ width:'100%', padding:'12px', background:'#3b5bdb', color:'#fff', border:'none', borderRadius:8, fontSize:14, fontWeight:600, cursor:'pointer' }}
            type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <div style={{ textAlign:'center', marginTop:16, fontSize:13, color:'#718096' }}>
          Already have an account? <Link to="/login" style={{ color:'#3b5bdb', fontWeight:500 }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}
