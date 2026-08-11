import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/interview/start', label: 'Start Interview', icon: '▶️' },
  { to: '/history', label: 'History', icon: '📋' },
  { to: '/analytics', label: 'Analytics', icon: '📊' },
  { to: '/resume', label: 'Resume & Skills', icon: '📄' },
  { to: '/profile', label: 'Profile', icon: '👤' },
];

const s = {
  wrap: { display:'flex', minHeight:'100vh' },
  sidebar: { width:220, background:'#fff', borderRight:'1px solid #e8eaed', display:'flex', flexDirection:'column', position:'fixed', top:0, left:0, height:'100vh', zIndex:100 },
  logo: { padding:'20px 20px 16px', borderBottom:'1px solid #e8eaed' },
  logoTitle: { fontSize:16, fontWeight:700, color:'#1a1a2e' },
  logoSub: { fontSize:11, color:'#9aa0b4', marginTop:2 },
  nav: { flex:1, padding:'8px 0' },
  link: { display:'flex', alignItems:'center', gap:10, padding:'10px 20px', fontSize:13, color:'#4a5568', textDecoration:'none', transition:'all .15s', borderLeft:'3px solid transparent' },
  linkActive: { background:'#f0f4ff', color:'#3b5bdb', borderLeftColor:'#3b5bdb', fontWeight:500 },
  main: { marginLeft:220, flex:1, padding:'28px 32px', minHeight:'100vh' },
  footer: { padding:'16px 20px', borderTop:'1px solid #e8eaed' },
  avatar: { width:36, height:36, borderRadius:'50%', background:'#3b5bdb', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:600, fontSize:13 },
  logoutBtn: { marginTop:10, width:'100%', padding:'7px', background:'none', border:'1px solid #e2e8f0', borderRadius:6, fontSize:12, color:'#e53e3e', cursor:'pointer' },
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || 'U';

  return (
    <div style={s.wrap}>
      <aside style={s.sidebar}>
        <div style={s.logo}>
          <div style={s.logoTitle}>🧠 InterviewAI</div>
          <div style={s.logoSub}>Placement prep platform</div>
        </div>
        <nav style={s.nav}>
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to}
              style={({ isActive }) => ({ ...s.link, ...(isActive ? s.linkActive : {}) })}>
              <span>{item.icon}</span> {item.label}
            </NavLink>
          ))}
        </nav>
        <div style={s.footer}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={s.avatar}>{initials}</div>
            <div>
              <div style={{ fontSize:13, fontWeight:500 }}>{user?.name}</div>
              <div style={{ fontSize:11, color:'#9aa0b4' }}>{user?.college || 'Student'}</div>
            </div>
          </div>
          <button style={s.logoutBtn} onClick={() => { logout(); navigate('/login'); }}>Sign out</button>
        </div>
      </aside>
      <main style={s.main}><Outlet /></main>
    </div>
  );
}
