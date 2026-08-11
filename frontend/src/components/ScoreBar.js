import React from 'react';
export default function ScoreBar({ label, value, max = 100 }) {
  const pct = Math.min(100, (value / max) * 100);
  const color = pct >= 75 ? '#38a169' : pct >= 50 ? '#d69e2e' : '#e53e3e';
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'#4a5568', marginBottom:4 }}>
        <span>{label}</span><span style={{ fontWeight:600 }}>{value}%</span>
      </div>
      <div style={{ height:6, background:'#edf2f7', borderRadius:3, overflow:'hidden' }}>
        <div style={{ height:'100%', width:`${pct}%`, background:color, borderRadius:3, transition:'width 1s ease' }} />
      </div>
    </div>
  );
}
