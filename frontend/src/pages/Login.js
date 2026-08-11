import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const s = {
  page: { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#f5f6fa' },
  card: { background:'#fff', borderRadius:16, padding:40, width:'100%', maxWidth:420, boxShadow:'0 4px 24px rgba(0,0,0,0.08)' },
  title: { fontSize:24, fontWeight:700, color:'#1a1a2e', marginBottom:6 },
  sub: { fontSize:14, color:'#718096', marginBottom:28 },
  label: { display:'block', fontSize:13, fontWeight:500, color:'#4a5568', marginBottom:6 },
  input: { width:'100%', padding:'10px 14px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:14, outline:'none', transition:'border .2s', marginBottom:18 },
  btn: { width:'100%', padding:'12px', background:'#3b5bdb', color:'#fff', border:'none', borderRadius:8, fontSize:14, fontWeight:600, cursor:'pointer', transition:'background .2s' },
  link: { textAlign:'center', marginTop:18, fontSize:13, color:'#718096' },
};

export default function Login() {
  const [form, setForm] = useState({ email:'', password:'' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Fill all fields'); return; }
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      nav('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={{ textAlign:'center', marginBottom:24 }}>
          <div style={{ fontSize:36 }}>🧠</div>
          <div style={s.title}>InterviewAI</div>
          <div style={s.sub}>Sign in to your account</div>
        </div>
        <form onSubmit={submit}>
          <label style={s.label}>Email</label>
          <input style={s.input} type="email" placeholder="you@example.com"
            value={form.email} onChange={e => setForm({...form, email:e.target.value})} />
          <label style={s.label}>Password</label>
          <input style={s.input} type="password" placeholder="••••••••"
            value={form.password} onChange={e => setForm({...form, password:e.target.value})} />
          <button style={s.btn} type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div style={s.link}>Don't have an account? <Link to="/register" style={{ color:'#3b5bdb', fontWeight:500 }}>Register</Link></div>
      </div>
    </div>
  );
}
